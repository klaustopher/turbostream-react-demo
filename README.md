# React + Turbo Streams Demo

A proof-of-concept showing how Turbo Streams can update props on a mounted React component without replacing or remounting it.

## The idea

Rails stays in control of data and business logic. React handles the UI. Turbo Streams are the bridge: a custom `react_update_item` stream action lets the server push granular prop updates to a specific item inside a React component's state.

The React component stays mounted throughout. Local component state (if any) is preserved across updates.

## How it works

### Wire format

The server sends a standard turbo stream element. Updated props are plain HTML attributes -- no JSON, no template body:

```html
<turbo-stream action="react_update_item" target="work-packages"
  collection="workPackages" item-id="1" status="In Progress">
</turbo-stream>
```

- `target` -- the DOM element the React component is mounted on
- `collection` -- which prop (an array) contains the item
- `item-id` -- which item in the array to update (matched by `id`)
- Everything else -- the attributes to merge into that item

### Client-side glue (`app/frontend/lib/react-turbo.tsx`)

There are no registries. The turbo stream action dispatches a custom DOM event (`react-turbo:update-item`) on the target element. A `TurboStreamBridge` React component listens for that event on its mount element and applies the partial update via `useState`.

The DOM element is the only shared reference between Turbo and React.

### Rails helper (`config/initializers/turbo_stream_actions.rb`)

```ruby
turbo_stream.react_update_item("work-packages",
  collection: "workPackages",
  id: wp["id"],
  status: wp["status"]
)
```

### Component structure

`WorkPackageCard` receives `workPackages` as a prop and renders a list. Each row is a `WorkPackageRow` child component -- props flow down normally via prop drilling.

## Running it

```sh
bin/setup
bin/dev
```

Open `http://localhost:3000` and click the status badges to cycle through Open / In Progress / Closed.

## Stack

- Rails 8.1, Turbo 8
- React 19, TypeScript
- Vite 8 with vite-plugin-rails
- Tailwind CSS 4
