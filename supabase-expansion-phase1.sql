-- ============================================
-- SUPABASE DATABASE EXPANSION - PHASE 1
-- Project Manager Application
-- ============================================
-- Features: Tags, Checklists, Comments
-- Run this script AFTER supabase-setup.sql
-- ============================================

-- ============================================
-- 1. TAGS SYSTEM
-- ============================================

-- Main tags table
CREATE TABLE public.tags (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#3B82F6',
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_user_tag_name UNIQUE(user_id, name)
);

COMMENT ON TABLE public.tags IS 'User-created tags for organizing projects and tasks';
COMMENT ON COLUMN public.tags.color IS 'Hex color code for tag display (e.g., #3B82F6)';

-- Project-Tag relationship (many-to-many)
CREATE TABLE public.project_tags (
    project_id BIGINT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    tag_id BIGINT NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (project_id, tag_id)
);

COMMENT ON TABLE public.project_tags IS 'Many-to-many relationship between projects and tags';

-- Task-Tag relationship (many-to-many)
CREATE TABLE public.task_tags (
    task_id BIGINT NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    tag_id BIGINT NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (task_id, tag_id)
);

COMMENT ON TABLE public.task_tags IS 'Many-to-many relationship between tasks and tags';

-- Indexes for tags
CREATE INDEX idx_tags_user_id ON public.tags(user_id);
CREATE INDEX idx_tags_name ON public.tags(name);
CREATE INDEX idx_project_tags_project_id ON public.project_tags(project_id);
CREATE INDEX idx_project_tags_tag_id ON public.project_tags(tag_id);
CREATE INDEX idx_task_tags_task_id ON public.task_tags(task_id);
CREATE INDEX idx_task_tags_tag_id ON public.task_tags(tag_id);

-- ============================================
-- 2. CHECKLISTS SYSTEM
-- ============================================

-- Checklist items for tasks
CREATE TABLE public.checklist_items (
    id BIGSERIAL PRIMARY KEY,
    task_id BIGINT NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    position INTEGER NOT NULL DEFAULT 0,
    completed_at TIMESTAMPTZ,
    completed_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.checklist_items IS 'Checklist items (sub-tasks) within tasks';
COMMENT ON COLUMN public.checklist_items.position IS 'Display order of checklist item (0-based)';
COMMENT ON COLUMN public.checklist_items.completed_by IS 'User who marked this item as completed';

-- Indexes for checklist items
CREATE INDEX idx_checklist_items_task_id ON public.checklist_items(task_id);
CREATE INDEX idx_checklist_items_task_position ON public.checklist_items(task_id, position);
CREATE INDEX idx_checklist_items_completed ON public.checklist_items(is_completed);

-- Trigger for checklist items updated_at
CREATE TRIGGER update_checklist_items_updated_at
    BEFORE UPDATE ON public.checklist_items
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger to update completed_at when is_completed changes
CREATE OR REPLACE FUNCTION public.update_checklist_completed_at()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_completed = TRUE AND OLD.is_completed = FALSE THEN
        NEW.completed_at = NOW();
        IF NEW.completed_by IS NULL THEN
            NEW.completed_by = auth.uid();
        END IF;
    ELSIF NEW.is_completed = FALSE AND OLD.is_completed = TRUE THEN
        NEW.completed_at = NULL;
        NEW.completed_by = NULL;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_checklist_completed_at
    BEFORE UPDATE ON public.checklist_items
    FOR EACH ROW
    WHEN (OLD.is_completed IS DISTINCT FROM NEW.is_completed)
    EXECUTE FUNCTION public.update_checklist_completed_at();

-- ============================================
-- 3. COMMENTS SYSTEM
-- ============================================

-- Comments for projects and tasks
CREATE TABLE public.comments (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    project_id BIGINT REFERENCES public.projects(id) ON DELETE CASCADE,
    task_id BIGINT REFERENCES public.tasks(id) ON DELETE CASCADE,
    parent_comment_id BIGINT REFERENCES public.comments(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_edited BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT comment_target_check CHECK (
        (project_id IS NOT NULL AND task_id IS NULL) OR
        (project_id IS NULL AND task_id IS NOT NULL)
    )
);

COMMENT ON TABLE public.comments IS 'Comments on projects and tasks with threading support';
COMMENT ON COLUMN public.comments.parent_comment_id IS 'For threaded replies - references parent comment';
COMMENT ON CONSTRAINT comment_target_check ON public.comments IS 'Ensures comment is for either project OR task, not both';

-- Indexes for comments
CREATE INDEX idx_comments_user_id ON public.comments(user_id);
CREATE INDEX idx_comments_project_id ON public.comments(project_id);
CREATE INDEX idx_comments_task_id ON public.comments(task_id);
CREATE INDEX idx_comments_parent_id ON public.comments(parent_comment_id);
CREATE INDEX idx_comments_created_at ON public.comments(created_at DESC);

-- Trigger for comments updated_at
CREATE TRIGGER update_comments_updated_at
    BEFORE UPDATE ON public.comments
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger to mark comment as edited
CREATE OR REPLACE FUNCTION public.mark_comment_edited()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.content IS DISTINCT FROM NEW.content THEN
        NEW.is_edited = TRUE;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_comment_edited
    BEFORE UPDATE ON public.comments
    FOR EACH ROW
    WHEN (OLD.content IS DISTINCT FROM NEW.content)
    EXECUTE FUNCTION public.mark_comment_edited();

-- ============================================
-- 4. ROW LEVEL SECURITY (RLS)
-- ============================================

-- ========== TAGS RLS ==========

ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_tags ENABLE ROW LEVEL SECURITY;

-- Users can manage their own tags
CREATE POLICY "Users can view their own tags"
    ON public.tags FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own tags"
    ON public.tags FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own tags"
    ON public.tags FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tags"
    ON public.tags FOR DELETE
    USING (auth.uid() = user_id);

-- Users can manage project_tags for their own projects
CREATE POLICY "Users can view tags on their projects"
    ON public.project_tags FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_tags.project_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can add tags to their projects"
    ON public.project_tags FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_tags.project_id
            AND projects.user_id = auth.uid()
        )
        AND
        EXISTS (
            SELECT 1 FROM public.tags
            WHERE tags.id = project_tags.tag_id
            AND tags.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can remove tags from their projects"
    ON public.project_tags FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = project_tags.project_id
            AND projects.user_id = auth.uid()
        )
    );

-- Users can manage task_tags for tasks in their projects
CREATE POLICY "Users can view tags on their tasks"
    ON public.task_tags FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            JOIN public.projects ON projects.id = tasks.project_id
            WHERE tasks.id = task_tags.task_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can add tags to their tasks"
    ON public.task_tags FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tasks
            JOIN public.projects ON projects.id = tasks.project_id
            WHERE tasks.id = task_tags.task_id
            AND projects.user_id = auth.uid()
        )
        AND
        EXISTS (
            SELECT 1 FROM public.tags
            WHERE tags.id = task_tags.tag_id
            AND tags.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can remove tags from their tasks"
    ON public.task_tags FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            JOIN public.projects ON projects.id = tasks.project_id
            WHERE tasks.id = task_tags.task_id
            AND projects.user_id = auth.uid()
        )
    );

-- ========== CHECKLISTS RLS ==========

ALTER TABLE public.checklist_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view checklist items in their tasks"
    ON public.checklist_items FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            JOIN public.projects ON projects.id = tasks.project_id
            WHERE tasks.id = checklist_items.task_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create checklist items in their tasks"
    ON public.checklist_items FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tasks
            JOIN public.projects ON projects.id = tasks.project_id
            WHERE tasks.id = checklist_items.task_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update checklist items in their tasks"
    ON public.checklist_items FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            JOIN public.projects ON projects.id = tasks.project_id
            WHERE tasks.id = checklist_items.task_id
            AND projects.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.tasks
            JOIN public.projects ON projects.id = tasks.project_id
            WHERE tasks.id = checklist_items.task_id
            AND projects.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete checklist items in their tasks"
    ON public.checklist_items FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.tasks
            JOIN public.projects ON projects.id = tasks.project_id
            WHERE tasks.id = checklist_items.task_id
            AND projects.user_id = auth.uid()
        )
    );

-- ========== COMMENTS RLS ==========

ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments on their projects/tasks"
    ON public.comments FOR SELECT
    USING (
        -- Comments on user's projects
        (project_id IS NOT NULL AND EXISTS (
            SELECT 1 FROM public.projects
            WHERE projects.id = comments.project_id
            AND projects.user_id = auth.uid()
        ))
        OR
        -- Comments on tasks in user's projects
        (task_id IS NOT NULL AND EXISTS (
            SELECT 1 FROM public.tasks
            JOIN public.projects ON projects.id = tasks.project_id
            WHERE tasks.id = comments.task_id
            AND projects.user_id = auth.uid()
        ))
    );

CREATE POLICY "Users can create comments on their projects/tasks"
    ON public.comments FOR INSERT
    WITH CHECK (
        auth.uid() = user_id
        AND
        (
            -- Project comment
            (project_id IS NOT NULL AND EXISTS (
                SELECT 1 FROM public.projects
                WHERE projects.id = comments.project_id
                AND projects.user_id = auth.uid()
            ))
            OR
            -- Task comment
            (task_id IS NOT NULL AND EXISTS (
                SELECT 1 FROM public.tasks
                JOIN public.projects ON projects.id = tasks.project_id
                WHERE tasks.id = comments.task_id
                AND projects.user_id = auth.uid()
            ))
        )
    );

CREATE POLICY "Users can update their own comments"
    ON public.comments FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments"
    ON public.comments FOR DELETE
    USING (auth.uid() = user_id);

-- ============================================
-- 5. HELPER FUNCTIONS
-- ============================================

-- Get checklist progress for a task
CREATE OR REPLACE FUNCTION public.get_checklist_progress(task_id_param BIGINT)
RETURNS TABLE(total INTEGER, completed INTEGER, percentage NUMERIC) AS $$
BEGIN
    RETURN QUERY
    SELECT
        COUNT(*)::INTEGER AS total,
        COUNT(*) FILTER (WHERE is_completed = TRUE)::INTEGER AS completed,
        CASE
            WHEN COUNT(*) = 0 THEN 0
            ELSE ROUND((COUNT(*) FILTER (WHERE is_completed = TRUE)::NUMERIC / COUNT(*)::NUMERIC) * 100, 2)
        END AS percentage
    FROM public.checklist_items
    WHERE checklist_items.task_id = task_id_param;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get comment count for a project
CREATE OR REPLACE FUNCTION public.get_project_comment_count(project_id_param BIGINT)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*)::INTEGER
        FROM public.comments
        WHERE project_id = project_id_param
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get comment count for a task
CREATE OR REPLACE FUNCTION public.get_task_comment_count(task_id_param BIGINT)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*)::INTEGER
        FROM public.comments
        WHERE task_id = task_id_param
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get all tags for a project
CREATE OR REPLACE FUNCTION public.get_project_tags(project_id_param BIGINT)
RETURNS TABLE(id BIGINT, name TEXT, color TEXT, description TEXT) AS $$
BEGIN
    RETURN QUERY
    SELECT t.id, t.name, t.color, t.description
    FROM public.tags t
    INNER JOIN public.project_tags pt ON pt.tag_id = t.id
    WHERE pt.project_id = project_id_param
    ORDER BY t.name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get all tags for a task
CREATE OR REPLACE FUNCTION public.get_task_tags(task_id_param BIGINT)
RETURNS TABLE(id BIGINT, name TEXT, color TEXT, description TEXT) AS $$
BEGIN
    RETURN QUERY
    SELECT t.id, t.name, t.color, t.description
    FROM public.tags t
    INNER JOIN public.task_tags tt ON tt.tag_id = t.id
    WHERE tt.task_id = task_id_param
    ORDER BY t.name;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 6. ENHANCED VIEWS
-- ============================================

-- Enhanced tasks view with checklist progress
CREATE OR REPLACE VIEW public.tasks_with_stats AS
SELECT
    t.*,
    COUNT(ci.id) AS total_checklist_items,
    COUNT(ci.id) FILTER (WHERE ci.is_completed = TRUE) AS completed_checklist_items,
    COUNT(c.id) AS comment_count,
    COUNT(tt.tag_id) AS tag_count
FROM public.tasks t
LEFT JOIN public.checklist_items ci ON ci.task_id = t.id
LEFT JOIN public.comments c ON c.task_id = t.id
LEFT JOIN public.task_tags tt ON tt.task_id = t.id
GROUP BY t.id;

-- Enhanced projects view with tags and comments
CREATE OR REPLACE VIEW public.projects_with_enhanced_stats AS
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
    COUNT(DISTINCT t.id) AS total_tasks,
    COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'completed') AS completed_tasks,
    COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'active') AS active_tasks,
    COUNT(DISTINCT t.id) FILTER (WHERE t.due_date < CURRENT_DATE AND t.status != 'completed') AS overdue_tasks,
    COUNT(DISTINCT c.id) AS comment_count,
    COUNT(DISTINCT pt.tag_id) AS tag_count
FROM public.projects p
LEFT JOIN public.tasks t ON t.project_id = p.id
LEFT JOIN public.comments c ON c.project_id = p.id
LEFT JOIN public.project_tags pt ON pt.project_id = p.id
GROUP BY p.id;

-- Grant permissions on views
GRANT SELECT ON public.tasks_with_stats TO authenticated;
GRANT SELECT ON public.projects_with_enhanced_stats TO authenticated;

-- ============================================
-- 7. GRANT PERMISSIONS
-- ============================================

GRANT ALL ON public.tags TO authenticated;
GRANT ALL ON public.project_tags TO authenticated;
GRANT ALL ON public.task_tags TO authenticated;
GRANT ALL ON public.checklist_items TO authenticated;
GRANT ALL ON public.comments TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================
-- PHASE 1 EXPANSION COMPLETE!
-- ============================================

-- Next steps:
-- 1. Run this script in Supabase SQL Editor
-- 2. Verify all tables were created successfully
-- 3. Test RLS policies by inserting sample data
-- 4. Get API documentation for these new tables
-- 5. Implement frontend components
--
-- New tables created:
-- - tags (user-created tags)
-- - project_tags (project-tag relationships)
-- - task_tags (task-tag relationships)
-- - checklist_items (sub-tasks within tasks)
-- - comments (comments on projects/tasks with threading)
--
-- All tables have RLS enabled and proper policies configured.
