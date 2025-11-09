

Table: project_tags

CREATE TABLE public.project_tags (
    project_id BIGINT NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    tag_id BIGINT NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (project_id, tag_id)
);

COMMENT ON TABLE public.project_tags IS 'Many-to-many relationship between projects and tags';

```js
//Read all rows
let { data: project_tags, error } = await supabase
  .from('project_tags')
  .select('*')
//Read specific columns
let { data: project_tags, error } = await supabase
  .from('project_tags')
  .select('some_column,other_column')
//Read referenced tables
let { data: project_tags, error } = await supabase
  .from('project_tags')
  .select(`
    some_column,
    other_table (
      foreign_key
    )
  `)
```
```js
//With filtering
let { data: project_tags, error } = await supabase
  .from('project_tags')
  .select("*")

  // Filters
  .eq('column', 'Equal to')
  .gt('column', 'Greater than')
  .lt('column', 'Less than')
  .gte('column', 'Greater than or equal to')
  .lte('column', 'Less than or equal to')
  .like('column', '%CaseSensitive%')
  .ilike('column', '%CaseInsensitive%')
  .is('column', null)
  .in('column', ['Array', 'Values'])
  .neq('column', 'Not equal to')

  // Arrays
  .contains('array_column', ['array', 'contains'])
  .containedBy('array_column', ['contained', 'by'])

  // Logical operators
  .not('column', 'like', 'Negate filter')
  .or('some_column.eq.Some value, other_column.eq.Other value')
````

insert

```js
//Insert a row
const { data, error } = await supabase
  .from('project_tags')
  .insert([
    { some_column: 'someValue', other_column: 'otherValue' },
  ])
  .select()
//Insert many rows
const { data, error } = await supabase
  .from('project_tags')
  .insert([
    { some_column: 'someValue' },
    { some_column: 'otherValue' },
  ])
  .select()
//Upsert matching rows
const { data, error } = await supabase
  .from('project_tags')
  .upsert({ some_column: 'someValue' })
  .select()
````
```js
//Update matching rows
const { data, error } = await supabase
  .from('project_tags')
  .update({ other_column: 'otherValue' })
  .eq('some_column', 'someValue')
  .select()
```
```js
//Delete matching rows
const { error } = await supabase
  .from('project_tags')
  .delete()
  .eq('some_column', 'someValue')
```


TABLE:tags
CREATE TABLE public.tags (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#3B82F6',
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_user_tag_name UNIQUE(user_id, name)
);
```js
//Read all rows
let { data: tags, error } = await supabase
  .from('tags')
  .select('*')
//Read specific columns
let { data: tags, error } = await supabase
  .from('tags')
  .select('some_column,other_column')
//Read referenced tables
let { data: tags, error } = await supabase
  .from('tags')
  .select(`
    some_column,
    other_table (
      foreign_key
    )
  `)
```
```js
//With filtering
let { data: tags, error } = await supabase
  .from('tags')
  .select("*")

  // Filters
  .eq('column', 'Equal to')
  .gt('column', 'Greater than')
  .lt('column', 'Less than')
  .gte('column', 'Greater than or equal to')
  .lte('column', 'Less than or equal to')
  .like('column', '%CaseSensitive%')
  .ilike('column', '%CaseInsensitive%')
  .is('column', null)
  .in('column', ['Array', 'Values'])
  .neq('column', 'Not equal to')

  // Arrays
  .contains('array_column', ['array', 'contains'])
  .containedBy('array_column', ['contained', 'by'])

  // Logical operators
  .not('column', 'like', 'Negate filter')
  .or('some_column.eq.Some value, other_column.eq.Other value')
````
```js
//Insert a row
const { data, error } = await supabase
  .from('tags')
  .insert([
    { some_column: 'someValue', other_column: 'otherValue' },
  ])
  .select()
//Insert many rows
const { data, error } = await supabase
  .from('tags')
  .insert([
    { some_column: 'someValue' },
    { some_column: 'otherValue' },
  ])
  .select()
//Upsert matching rows
const { data, error } = await supabase
  .from('tags')
  .upsert({ some_column: 'someValue' })
  .select()
  ```
```js
//Update matching rows
const { data, error } = await supabase
  .from('tags')
  .update({ other_column: 'otherValue' })
  .eq('some_column', 'someValue')
  .select()

//Delete matching rows
const { error } = await supabase
  .from('tags')
  .delete()
  .eq('some_column', 'someValue')
```
TABLE:tasks_tags

CREATE TABLE public.task_tags (
    task_id BIGINT NOT NULL REFERENCES public.tasks(id) ON DELETE CASCADE,
    tag_id BIGINT NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (task_id, tag_id)
);

COMMENT ON TABLE public.task_tags IS 'Many-to-many relationship between tasks and tags';

```js
//Read all rows
let { data: task_tags, error } = await supabase
  .from('task_tags')
  .select('*')
//Read specific columns
let { data: task_tags, error } = await supabase
  .from('task_tags')
  .select('some_column,other_column')
//Read referenced tables
let { data: task_tags, error } = await supabase
  .from('task_tags')
  .select(`
    some_column,
    other_table (
      foreign_key
    )
  `)
  
  
  //With filtering
  let { data: task_tags, error } = await supabase
    .from('task_tags')
    .select("*")
  
    // Filters
    .eq('column', 'Equal to')
    .gt('column', 'Greater than')
    .lt('column', 'Less than')
    .gte('column', 'Greater than or equal to')
    .lte('column', 'Less than or equal to')
    .like('column', '%CaseSensitive%')
    .ilike('column', '%CaseInsensitive%')
    .is('column', null)
    .in('column', ['Array', 'Values'])
    .neq('column', 'Not equal to')
  
    // Arrays
    .contains('array_column', ['array', 'contains'])
    .containedBy('array_column', ['contained', 'by'])
  
    // Logical operators
    .not('column', 'like', 'Negate filter')
    .or('some_column.eq.Some value, other_column.eq.Other value')
    
    
    //Insert a row
    const { data, error } = await supabase
      .from('task_tags')
      .insert([
        { some_column: 'someValue', other_column: 'otherValue' },
      ])
      .select()
    //Insert many rows
    const { data, error } = await supabase
      .from('task_tags')
      .insert([
        { some_column: 'someValue' },
        { some_column: 'otherValue' },
      ])
      .select()
    
  
    //Upsert matching rows
    const { data, error } = await supabase
      .from('task_tags')
      .upsert({ some_column: 'someValue' })
      .select()
      
    
    //Update matching rows
    const { data, error } = await supabase
      .from('task_tags')
      .update({ other_column: 'otherValue' })
      .eq('some_column', 'someValue')
      .select()
      
      
      
    //Delete matching rows
    const { error } = await supabase
      .from('task_tags')
      .delete()
      .eq('some_column', 'someValue')
```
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

```js
//Read all rows
let { data: checklist_items, error } = await supabase
  .from('checklist_items')
  .select('*')
//Read specific columns
let { data: checklist_items, error } = await supabase
  .from('checklist_items')
  .select('some_column,other_column')
//Read referenced tables
let { data: checklist_items, error } = await supabase
  .from('checklist_items')
  .select(`
    some_column,
    other_table (
      foreign_key
    )
  `)

//With filtering
let { data: checklist_items, error } = await supabase
  .from('checklist_items')
  .select("*")

  // Filters
  .eq('column', 'Equal to')
  .gt('column', 'Greater than')
  .lt('column', 'Less than')
  .gte('column', 'Greater than or equal to')
  .lte('column', 'Less than or equal to')
  .like('column', '%CaseSensitive%')
  .ilike('column', '%CaseInsensitive%')
  .is('column', null)
  .in('column', ['Array', 'Values'])
  .neq('column', 'Not equal to')

  // Arrays
  .contains('array_column', ['array', 'contains'])
  .containedBy('array_column', ['contained', 'by'])

  // Logical operators
  .not('column', 'like', 'Negate filter')
  .or('some_column.eq.Some value, other_column.eq.Other value')

//Insert a row
const { data, error } = await supabase
  .from('checklist_items')
  .insert([
    { some_column: 'someValue', other_column: 'otherValue' },
  ])
  .select()
//Insert many rows
const { data, error } = await supabase
  .from('checklist_items')
  .insert([
    { some_column: 'someValue' },
    { some_column: 'otherValue' },
  ])
  .select()
//Upsert matching rows
const { data, error } = await supabase
  .from('checklist_items')
  .upsert({ some_column: 'someValue' })
  .select()

//Update matching rows
const { data, error } = await supabase
  .from('checklist_items')
  .update({ other_column: 'otherValue' })
  .eq('some_column', 'someValue')
  .select()

//Delete matching rows
const { error } = await supabase
  .from('checklist_items')
  .delete()
  .eq('some_column', 'someValue')
```
3. COMMENTS SYSTEM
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

```js
Read all rows
let { data: comments, error } = await supabase
  .from('comments')
  .select('*')

Copy
Read specific columns
let { data: comments, error } = await supabase
  .from('comments')
  .select('some_column,other_column')
Read referenced tables
let { data: comments, error } = await supabase
  .from('comments')
  .select(`
    some_column,
    other_table (
      foreign_key
    )
  `)
  
  
  With filtering
  let { data: comments, error } = await supabase
    .from('comments')
    .select("*")
  
    // Filters
    .eq('column', 'Equal to')
    .gt('column', 'Greater than')
    .lt('column', 'Less than')
    .gte('column', 'Greater than or equal to')
    .lte('column', 'Less than or equal to')
    .like('column', '%CaseSensitive%')
    .ilike('column', '%CaseInsensitive%')
    .is('column', null)
    .in('column', ['Array', 'Values'])
    .neq('column', 'Not equal to')
  
    // Arrays
    .contains('array_column', ['array', 'contains'])
    .containedBy('array_column', ['contained', 'by'])
  
    // Logical operators
    .not('column', 'like', 'Negate filter')
    .or('some_column.eq.Some value, other_column.eq.Other value')
    
    
    
    //Insert a row
    const { data, error } = await supabase
      .from('comments')
      .insert([
        { some_column: 'someValue', other_column: 'otherValue' },
      ])
      .select()
    //Insert many rows
    const { data, error } = await supabase
      .from('comments')
      .insert([
        { some_column: 'someValue' },
        { some_column: 'otherValue' },
      ])
      .select()
    //Upsert matching rows
    const { data, error } = await supabase
      .from('comments')
      .upsert({ some_column: 'someValue' })
      .select()
      
      
  //Update matching rows
  const { data, error } = await supabase
    .from('comments')
    .update({ other_column: 'otherValue' })
    .eq('some_column', 'someValue')
    .select()
    
    
  //Delete matching rows
  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('some_column', 'someValue')
```
