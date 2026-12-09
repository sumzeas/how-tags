# Sprint 3 Report 
## What's New (User Facing)
 * Feature 1: Password reset by email
 * Feature 2: Top bar with Home, Search, and account links on every page
 * Feature 3: Search box accepts any tag instead of a fixed list
 * Feature 4: Pages can use text IDs (for example `/pages/hello`)

## Work Summary (Developer Facing)
In this sprint we focused on deployment and on finishing work carried over from sprint 2. We added a Dockerfile and a GitHub Actions workflow that builds and publishes the Docker image, and set up a Railway redeploy after each push to main. Password follows our 
privacy-oriented design: because we never store email addresses, the reset link is sent to the address the user types, matched against the stored HMAC. Reset tokens are stored only as hashes, are single-use, and expire after one hour, and a reset signs the account out everywhere. The response never reveals whether an email is registered. Emails go through Brevo's HTTP API, and in development they are printed to the terminal when no API key is set. We replaced the separate page headers with one shared top bar in the root layout, added tests for Markdown page rendering, and updated Next.js. We found that the `pages` table stores page IDs as text while the lookup code only accepted numbers, so we removed the numeric check. The ID is still passed to the database only as a query parameter. We also wrote the sprint 3 user stories, which cover an in-page editor, per-page editor permissions, and code copy buttons.

## Unfinished Work
[Issue #7: Tag-based Filtering](https://github.com/sumzeas/how-tags/issues/7)
[Issue #9: Tag Suggestion List](https://github.com/sumzeas/how-tags/issues/9)
[Issue #20: In-Page Markdown File Editor](https://github.com/sumzeas/how-tags/issues/)
[Issue #24: Code Copy Button](https://github.com/sumzeas/how-tags/issues/24)
[Issue #23: Comment Section](https://github.com/sumzeas/how-tags/issues/23)
[Issue #21: Editor Status](https://github.com/sumzeas/how-tags/issues/21)

## Completed Issues/User Stories
Here are links to the issues that we completed in this sprint:
[Issue #2: Password Recovery Email](https://github.com/sumzeas/how-tags/issues/2)
[Issue #16: Markdown Rendering](https://github.com/sumzeas/how-tags/issues/16)

 ## Incomplete Issues/User Stories
 Here are links to issues we worked on but did not complete in this sprint:
 
 * URL of issue 1: https://github.com/sumzeas/how-tags/issues/7 << The search box now accepts any tag, but it does not yet look up pages by tag or redirect >>
 * URL of issue 2: https://github.com/sumzeas/how-tags/issues/9 << Tags are not yet stored with pages in the database, so there is nothing to suggest from >>

## Code Files for Review
Please review the following code files, which were actively developed during this sprint, for quality:
* [lib/auth/passwordReset.ts](https://github.com/sumzeas/how-tags/blob/5b9445cbd934cc556c92c81fd52901ef0b138ec7/lib/auth/passwordReset.ts)
* [lib/email/mailer.ts](https://github.com/sumzeas/how-tags/blob/5b9445cbd934cc556c92c81fd52901ef0b138ec7/lib/email/mailer.ts)
* [lib/pages.ts](https://github.com/sumzeas/how-tags/blob/5b9445cbd934cc556c92c81fd52901ef0b138ec7/lib/pages.ts)
* [app/_components/SiteHeader.tsx](https://github.com/sumzeas/how-tags/blob/5b9445cbd934cc556c92c81fd52901ef0b138ec7/app/_components/SiteHeader.tsx)
* [Dockerfile](https://github.com/sumzeas/how-tags/blob/5b9445cbd934cc556c92c81fd52901ef0b138ec7/Dockerfile)

## Retrospective Summary
Here's what went well:
  * Set up Docker builds and automatic deployment
  * Finished password recovery, which had carried over since sprint 1
  * Added tests for Markdown rendering, the top bar, password reset, and email
 
Here's what we'd like to improve:
   * Finish the tag search stories (#7 and #9), which have carried over since sprint 1
   * Spread work across the sprint; most of it was merged in the last few days
