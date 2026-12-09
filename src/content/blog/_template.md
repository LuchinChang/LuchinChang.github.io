---
title: The title of the post
date: 2027-01-15
summary: One sentence that shows under the title in the list and in search.
draft: true
---
Copy this file, rename it (the file name becomes the address, so
`hello-world.md` is published at /blog/hello-world/), and remove the
`draft: true` line when the post is ready. Files that start with an
underscore, like this one, are never published.

## A heading

Normal Markdown works: **bold**, *italic*, [links](https://example.com),
lists, quotes, tables and images (put pictures in `public/blog/` and write
`![what the picture shows](/blog/picture.jpg)`).

Code blocks are highlighted:

```python
def reach(s):
    return s in goal
```

Maths works too, inline like $\varphi = \Box\Diamond p$ or on its own line:

$$
Q(s,a) \leftarrow Q(s,a) + \alpha\,\bigl(r + \gamma \max_{a'} Q(s',a') - Q(s,a)\bigr)
$$
