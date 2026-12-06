# Sprint 3 Roadmap

## In-Page Markdown File Editor
**As an** Editor
**I need** to edit a page's markdown in the browser with a live preview
**So that** I can improve pages without leaving the site.
### Details and Assumptions
* The page owner is always an editor
* Editors are granted by the page owner (see Assigning/Removing Permissions)
* Raw HTML in the markdown is never rendered

### Acceptance Criteria
```gherkin
Given I am the owner or an editor of a page,
When I open the page,
Then I see an "Edit" link
And when I save changes, the page shows the new content.
```

```gherkin
Given I am not an editor, or my editor permission was removed,
When I open the page,
Then I do not see an "Edit" link
And a direct save request is rejected.
```

```gherkin
Given I am editing a page,
When I switch to the Preview tab,
Then I see the rendered markdown before saving.
```

## Assigning/Removing Permissions
**As a** creator of a page
**I need** add moderators/editors
**So that** I don't need to manage the page alone.
### Details and Assumptions
* There is a page owned by the creator
* There is a menu to view contributers

### Acceptance Criteria
```gherkin
Given 'Flamingo1044' has no permissions,
When the owner enters 'Flamingo1044',
Then they can add them as an editor, moderator, or both
```

```gherkin
Given 'Flamingo1044' is an editor,
When the owner enters 'Flamingo1044',
Then they can remove their editor permission
```

## Code Copy Button
**As a** User
**I need** a copy button on code blocks
**So that** I can paste commands and snippets without selecting them by hand.
### Details and Assumptions
* Code blocks are fenced blocks in the page markdown
* The browser allows clipboard access

### Acceptance Criteria
```gherkin
Given a page with a fenced code block,
When I click its Copy button,
Then the block's exact text is on my clipboard
And the button briefly reads "Copied!".
```

```gherkin
Given a page with inline code,
When the page is loaded,
Then no copy button is shown for the inline code.
```

## Tag Suggestion List
**As a** User
**I need** to see a list of tags as I type
**So that** I can know what tags are available.

### Details and Assumptions
- There are some pages in the database
- There is a UI to input tags
- There is a caching layer to quickly fetch tags

### Acceptance Criteria
```Gherkin
Given the available tags <c, cpp, csharp, clang>,
When I type the letter 'c',
Then an inline drop-down showing <c, cpp, csharp, clang>.
```

```Gherkin
Given the available tags <c, cpp, csharp, clang>,
When I type in 'cl',
Then an inline drop-down showing <clang>.
```

```Gherkin
Given the available tags <c, cpp, csharp, clang>,
When I type the letter 'a',
Then no inline drop-down list should appear.
```

## Tag-based Filtering
**As a** User
**I need** to filter a page by tags such as programming language or library
**So that** I can precisely narrow my search results without typing in full questions.
### Details and Assumptions
* There are some pages in the database
* There is a UI to input tags

### Acceptance Criteria
```gherkin
Given a page with tags <python, print> exists,
When I input the exact number of tags in any permutation into my search query,
Then I should be redirected to the correct page and be view it.
```
```gherkin
Given a page with tags <python, threads> exists,
When I input the incorrect number of tags into my search query,
Then I will NOT be redirected
And receive an error message saying the page does not exist.
```

## Markdown Rendering
**As an** Editor
**I need** pages to display markdown
**So that** anyone can create page with plain text.
### Details and Assumptions
* There needs to be a way to render markdown on the browser

### Acceptance Criteria
```gherkin
Given a page in markdown,
When the page is loaded,
Then it should display valid HTML.
``` 
