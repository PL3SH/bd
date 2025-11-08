TABLE projects
Read all rows
```js
let { data: projects, error } = await supabase
  .from('projects')
  .select('*')
```

Read specific columns
```js
let { data: projects, error } = await supabase
  .from('projects')
  .select('some_column,other_column')
```

Read referenced tables

```js
let { data: projects, error } = await supabase
  .from('projects')
  .select(`
    some_column,
    other_table (
      foreign_key
    )
  `)
```
With pagination
```js
let { data: projects, error } = await supabase
  .from('projects')
  .select('*')
  .range(0, 9)
```
With filtering
```js

let { data: projects, error } = await supabase
  .from('projects')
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
```
Insert a row
```js

const { data, error } = await supabase
  .from('projects')
  .insert([
    { some_column: 'someValue', other_column: 'otherValue' },
  ])
  .select()

```

Insert many rows

```js

const { data, error } = await supabase
  .from('projects')
  .insert([
    { some_column: 'someValue' },
    { some_column: 'otherValue' },
  ])
  .select()

```

Upsert matching rows
```js

const { data, error } = await supabase
  .from('projects')
  .upsert({ some_column: 'someValue' })
  .select()

```

Update matching rows

```js

const { data, error } = await supabase
  .from('projects')
  .update({ other_column: 'otherValue' })
  .eq('some_column', 'someValue')
  .select()

```

Delete rows
```js

const { error } = await supabase
  .from('projects')
  .delete()
  .eq('some_column', 'someValue')

```
Tasks

Read all rows

```js

let { data: tasks, error } = await supabase
  .from('tasks')
  .select('*')

```
Read specific columns

```js
let { data: tasks, error } = await supabase
  .from('tasks')
  .select('some_column,other_column')
```
Read referenced tables
```js

let { data: tasks, error } = await supabase
  .from('tasks')
  .select(`
    some_column,
    other_table (
      foreign_key
    )
  `)

```
With pagination
```js

let { data: tasks, error } = await supabase
  .from('tasks')
  .select('*')
  .range(0, 9)

```
Filtering
```js

let { data: tasks, error } = await supabase
  .from('tasks')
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

```
Insert a row

```js

const { data, error } = await supabase
  .from('tasks')
  .insert([
    { some_column: 'someValue', other_column: 'otherValue' },
  ])
  .select()

```
Insert many rows
```js

const { data, error } = await supabase
  .from('tasks')
  .insert([
    { some_column: 'someValue' },
    { some_column: 'otherValue' },
  ])
  .select()

```
Upsert matching rows
```js
const { data, error } = await supabase
  .from('tasks')
  .upsert({ some_column: 'someValue' })
  .select()

```
Update matching rows
```js

const { data, error } = await supabase
  .from('tasks')
  .update({ other_column: 'otherValue' })
  .eq('some_column', 'someValue')
  .select()

```
Delete matching rows
```js

const { error } = await supabase
  .from('tasks')
  .delete()
  .eq('some_column', 'someValue')

```
