-- ============================================
-- SUPABASE DATABASE SETUP SCRIPT
-- Project Manager Application
-- ============================================

-- This script will create all necessary tables, types, policies,
-- and functions for the Project Manager application.

-- Run this entire script in your Supabase SQL Editor
-- Dashboard > SQL Editor > New Query

-- ============================================
-- 1. CREATE CUSTOM ENUM TYPES
-- ============================================

-- Status enum for projects and tasks
CREATE TYPE public.status_enum AS ENUM (
    'active',
    'in_progress',
    'paused',
    'under_review',
    'cancelled',
    'completed'
);

-- Priority enum for tasks
CREATE TYPE public.priority_enum AS ENUM (
    'normal',
    'irrelevant',
    'important',
    'critical'
);

-- ============================================
-- 2. CREATE TABLES
-- ============================================

-- Projects table
CREATE TABLE public.projects (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT,
    description TEXT,
    start_date DATE,
    end_date DATE,
    status public.status_enum NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add comment to projects table
COMMENT ON TABLE public.projects IS 'Stores user projects with their details and status';
COMMENT ON COLUMN public.projects.user_id IS 'Foreign key to auth.users - owner of the project';
COMMENT ON COLUMN public.projects.status IS 'Current status of the project';

-- Tasks table
CREATE TABLE public.tasks (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    due_date DATE,
    priority public.priority_enum NOT NULL DEFAULT 'normal',
    status public.status_enum NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add comment to tasks table
COMMENT ON TABLE public.tasks IS 'Stores tasks associated with projects';
COMMENT ON COLUMN public.tasks.project_id IS 'Foreign key to projects - parent project';
COMMENT ON COLUMN public.tasks.priority IS 'Priority level of the task';
COMMENT ON COLUMN public.tasks.status IS 'Current status of the task';

-- ============================================
-- 3. CREATE INDEXES FOR PERFORMANCE
-- ============================================

-- Index on projects.user_id for faster user-based queries
CREATE INDEX idx_projects_user_id ON public.projects(user_id);

-- Index on projects.status for filtering
CREATE INDEX idx_projects_status ON public.projects(status);

-- Index on projects.created_at for sorting
CREATE INDEX idx_projects_created_at ON public.projects(created_at DESC);

-- Index on tasks.project_id for faster project-task queries
CREATE INDEX idx_tasks_project_id ON public.tasks(project_id);

-- Index on tasks.status for filtering
CREATE INDEX idx_tasks_status ON public.tasks(status);

-- Index on tasks.priority for filtering
CREATE INDEX idx_tasks_priority ON public.tasks(priority);

-- Index on tasks.due_date for date-based queries
CREATE INDEX idx_tasks_due_date ON public.tasks(due_date);

-- Composite index for common queries
CREATE INDEX idx_tasks_project_status ON public.tasks(project_id, status);
CREATE INDEX idx_tasks_project_priority ON public.tasks(project_id, priority);

-- ============================================
-- 4. CREATE TRIGGERS FOR AUTO-UPDATING TIMESTAMPS
-- ============================================

-- Function to update the updated_at column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for projects table
CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger for tasks table
CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- 5. ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on projects table
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Enable RLS on tasks table
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 6. CREATE RLS POLICIES
-- ============================================

-- ========== PROJECTS POLICIES ==========

-- Policy: Users can view their own projects
CREATE POLICY "Users can view their own projects"
    ON public.projects
    FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own projects
CREATE POLICY "Users can insert their own projects"
    ON public.projects
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own projects
CREATE POLICY "Users can update their own projects"
    ON public.projects
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own projects
CREATE POLICY "Users can delete their own projects"
    ON public.projects
    FOR DELETE
    USING (auth.uid() = user_id);

-- ========== TASKS POLICIES ==========

-- Policy: Users can view tasks from their own projects
CREATE POLICY "Users can view tasks from their projects"
    ON public.tasks
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = tasks.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Policy: Users can insert tasks to their own projects
CREATE POLICY "Users can insert tasks to their projects"
    ON public.tasks
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = tasks.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Policy: Users can update tasks from their own projects
CREATE POLICY "Users can update tasks from their projects"
    ON public.tasks
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = tasks.project_id
            AND projects.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = tasks.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Policy: Users can delete tasks from their own projects
CREATE POLICY "Users can delete tasks from their projects"
    ON public.tasks
    FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = tasks.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- ============================================
-- 7. CREATE HELPER FUNCTIONS (OPTIONAL)
-- ============================================

-- Function to get project count by user
CREATE OR REPLACE FUNCTION public.get_user_project_count(user_uuid UUID)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*)::INTEGER
        FROM public.projects
        WHERE user_id = user_uuid
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get task count by project
CREATE OR REPLACE FUNCTION public.get_project_task_count(proj_id BIGINT)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*)::INTEGER
        FROM public.tasks
        WHERE project_id = proj_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get overdue tasks count for a project
CREATE OR REPLACE FUNCTION public.get_overdue_tasks_count(proj_id BIGINT)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*)::INTEGER
        FROM public.tasks
        WHERE project_id = proj_id
        AND due_date < CURRENT_DATE
        AND status != 'completed'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 8. CREATE VIEWS (OPTIONAL BUT USEFUL)
-- ============================================

-- View: Projects with task counts
CREATE OR REPLACE VIEW public.projects_with_stats AS
SELECT
    p.id,
    p.user_id,
    p.name,
    p.description,
    p.start_date,
    p.end_date,
    p.status,
    p.created_at,
    p.updated_at,
    COUNT(t.id) AS total_tasks,
    COUNT(t.id) FILTER (WHERE t.status = 'completed') AS completed_tasks,
    COUNT(t.id) FILTER (WHERE t.status = 'active') AS active_tasks,
    COUNT(t.id) FILTER (WHERE t.due_date < CURRENT_DATE AND t.status != 'completed') AS overdue_tasks
FROM public.projects p
LEFT JOIN public.tasks t ON t.project_id = p.id
GROUP BY p.id;

-- Grant access to the view
GRANT SELECT ON public.projects_with_stats TO authenticated;

-- ============================================
-- 9. GRANT PERMISSIONS
-- ============================================

-- Grant necessary permissions to authenticated users
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON public.projects TO authenticated;
GRANT ALL ON public.tasks TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================
-- 10. INSERT SAMPLE DATA (OPTIONAL - FOR TESTING)
-- ============================================

-- IMPORTANT: Uncomment the following lines if you want to insert sample data
-- Make sure to replace 'YOUR_USER_ID' with an actual user ID from auth.users

/*
-- Get your user ID first by running:
-- SELECT id FROM auth.users WHERE email = 'your-email@example.com';

-- Sample project
INSERT INTO public.projects (user_id, name, description, start_date, end_date, status)
VALUES
    ('YOUR_USER_ID', 'Proyecto de Ejemplo', 'Este es un proyecto de prueba', '2024-01-01', '2024-12-31', 'active');

-- Get the project ID
-- SELECT id FROM public.projects WHERE name = 'Proyecto de Ejemplo';

-- Sample tasks (replace PROJECT_ID with the actual project ID)
INSERT INTO public.tasks (project_id, name, description, due_date, priority, status)
VALUES
    (PROJECT_ID, 'Tarea de prueba 1', 'Descripción de la primera tarea', '2024-06-30', 'important', 'active'),
    (PROJECT_ID, 'Tarea de prueba 2', 'Descripción de la segunda tarea', '2024-07-15', 'normal', 'in_progress'),
    (PROJECT_ID, 'Tarea de prueba 3', 'Descripción de la tercera tarea', '2024-05-20', 'critical', 'completed');
*/

-- ============================================
-- SETUP COMPLETE!
-- ============================================

-- Your database is now ready to use with the Project Manager application.
--
-- Next steps:
-- 1. Configure authentication settings in Supabase Dashboard
-- 2. Copy your Supabase URL and anon key
-- 3. Update src/js/services/supabaseClient.js with your credentials
-- 4. Start using the application!
--
-- For more information, check the README.md file.
