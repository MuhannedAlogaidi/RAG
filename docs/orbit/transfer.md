# Orbit · Import and export · 47

Start `npm run demo` with the authentication endpoints unset. Open **Import & export** from Records or go to `/transfer`. Use fictional data. The demo processes files in your browser, and records are shared by demo accounts in the same tab. Changes use session storage when available.

## Import

1. Try the sample or drop a single UTF-8 CSV with unique headers. The limit is 1 MiB, 500 data rows and 40 columns. Quote commas and line breaks and double any quotes inside a quoted cell.
2. Check the mappings. Each source column can be used once. Choose a column for **Record title**. Unmapped optional fields use their defaults.
3. Review the preview. Expand **Details** to verify labels, references and descriptions. Download the error list to see the starting line and the issues for each rejected record.
4. Correct the file and upload it again or explicitly skip rejected rows. Only **Confirm import** adds records. Try **Fail the next save** in Demo tools and confirm again to test recovery.

| Field        | Accepted values                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Record title | Required, up to 90 characters. A title must be unique across the batch, existing records and Trash. Case and outer spaces are ignored. |
| Collection   | Design (default), Engineering, Operations or Research                                                                                  |
| Status       | Planned (default), In progress, In review or Complete                                                                                  |
| Estimate     | 1–100 whole hours, default 1                                                                                                           |
| Reference    | Six digits, with an optional hyphen between groups of three                                                                            |
| Labels       | Priority, Internal, External, Review, Planning, Research, Updates, Events or Support. Separate multiple labels with a vertical bar.    |
| Description  | Up to 2,000 characters                                                                                                                 |

The simulated save validates the whole accepted batch again, assigns fresh IDs and records the import in each new record's history. It never overwrites existing records.

## Export

Select records across pages and click **Export selected**, or open the **Export** tab for all records. Narrow the preview by search, collection or status. Downloads include every matching page and exclude Trash.

- CSV includes all editable fields. Formula-like cell values receive a leading apostrophe for spreadsheet safety. Use the CSV to prepare new records with unique titles.
- PDF includes record IDs, the export date and page numbers. The browser renders lines outside the built-in font's character set as images, so they cannot be selected as text.

## Standalone preview

Run from the repository root after installing dependencies. The relative base keeps the PDF module inside the offline preview.

```sh
npx vite build --mode demo --base ./ --outDir dist
python scripts/build-preview.py dist Orbit_Transfer.html transfer
```
