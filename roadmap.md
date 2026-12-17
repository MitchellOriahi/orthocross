# Continue Reading recents dropdown
- [x] Make the Recents row inside the Continue Reading card open and close in place, keeping the full-screen list reachable through View all. Six recents tests pass; signed-in phone check: collapsed by default with eight chips, tap expands the date-grouped list in the card, View all opens the full-screen list, Back returns with the dropdown still open, tapping a row opens that chapter.

# Whole Bible in every version
- [x] Every book of all 19 versions loads complete (numbered books, Song of Songs, YLT, default-KJV sample chapters, Greek Septuagint text and Nehemiah, Joel/Malachi in Greek and Hebrew); 1 Enoch and Jubilees complete from R. H. Charles; "coming soon" message replaced by a retry.
- [ ] 1–3 Meqabyan: waiting on the owner's choice (hide, supply an approved translation, or list only existing chapters).
- [ ] Production backend: redeploy `fetch-bible-chapter` (index.ts + sources.ts).
- [ ] Greek verse search still reads the old dictionary-form Old Testament source (`_shared/bibleSearch.ts`, el-lxx).
