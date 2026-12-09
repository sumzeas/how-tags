# Sprint 2 Report 
Video Link: 
## What's New (User Facing)
 * Feature 1: Sign up, sign in, and sign out
 * Feature 2: Account deletion from the profile page
 * Feature 3: Home page with navigation
 * Feature 4: Markdown pages at `/pages/[pid]`
 * Feature 5: Admin role with site settings and role management
 * Feature 6: Moderator role with post locking and a moderation log

## Work Summary (Developer Facing)
In this sprint we built on the user profile class from sprint 1 and turned it into working accounts. Sign-in uses session tokens stored in an httpOnly cookie, and only a SHA-256 hash of each token is kept in the database. Account deletion asks for the password again and removes the user's sessions along with the account. We added a Postgres connection pool for page content and a dynamic route that renders a page's Markdown, kept separate from the SQLite user store so the storage can be swapped later. The admin and moderator roles build on the existing `UserProfile` class. Every admin and moderator action re-checks the user's role on the server and writes an entry to an audit or moderation log, and the protected routes return a 403 to anyone without the right role. A code review partway through the sprint found session-handling bugs, which we fixed before building the roles on top.

## Unfinished Work
[Issue #7: Tag-based Filtering](https://github.com/sumzeas/how-tags/issues/7)
[Issue #9: Tag Suggestion List](https://github.com/sumzeas/how-tags/issues/9)
[Issue #2: Password Recovery Email](https://github.com/sumzeas/how-tags/issues/2)

## Completed Issues/User Stories
Here are links to the issues that we completed in this sprint:
[Issue #16: Markdown Rendering](https://github.com/sumzeas/how-tags/issues/16)
[Issue #18: Home Page](https://github.com/sumzeas/how-tags/issues/18)
[Issue #4: Moderator Class](https://github.com/sumzeas/how-tags/issues/4)
[Issue #5: Admin Class](https://github.com/sumzeas/how-tags/issues/5)

 ## Incomplete Issues/User Stories
 Here are links to issues we worked on but did not complete in this sprint:
 
 * URL of issue 1: https://github.com/sumzeas/how-tags/issues/7 << The search box still uses a hard-coded tag list and does not yet redirect to a page >>
 * URL of issue 2: https://github.com/sumzeas/how-tags/issues/9 << Depends on tags being stored with pages in the database >>

## Code Files for Review
Please review the following code files, which were actively developed during this sprint, for quality:
* [lib/auth](https://github.com/sumzeas/how-tags/tree/deeec4b71e235fb61e1262fad92fd85018669793/lib/auth)
* [lib/users](https://github.com/sumzeas/how-tags/tree/deeec4b71e235fb61e1262fad92fd85018669793/lib/users)
* [app/pages/[pid]](https://github.com/sumzeas/how-tags/tree/deeec4b71e235fb61e1262fad92fd85018669793/app/pages/%5Bpid%5D)
* [app/_components/HomeContent.tsx](https://github.com/sumzeas/how-tags/blob/deeec4b71e235fb61e1262fad92fd85018669793/app/_components/HomeContent.tsx)
* [proxy.ts](https://github.com/sumzeas/how-tags/blob/deeec4b71e235fb61e1262fad92fd85018669793/proxy.ts)

## Retrospective Summary
Here's what went well:
  * Added a GitHub issue template for user stories, as planned in sprint 1
  * Wrote sprint 2 user stories with Gherkin acceptance criteria
  * Added tests alongside the new account, admin, and moderator code
  * Used code review to catch session bugs before building on them
 
Here's what we'd like to improve:
   * Finish the tag search stories (#7 and #9), which carried over from sprint 1
   * Spread work more evenly across the sprint instead of merging large features at the end
   * Take more screenshots of Kanban board progress
  
Here are changes we plan to implement in the next sprint:
   * Connect the search box to tags stored in the database
   * Finish password recovery by email
