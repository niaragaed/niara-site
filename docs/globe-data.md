# The globe's data: which countries light up

The globe in the EXCHANGE section of the landing page (`/`) draws the Earth as dots, each one
tagged with its country. White lights will show where Niara's accounts are. **That data does
not exist yet**, so `COUNTRY_LEVELS` in `src/lib/globe/country-levels.ts` is empty and every
country has the same neutral brightness. The text beside the globe says so.

Do not fill it with examples, estimates or "typical" countries, not even as a fallback.

## What the site receives

```ts
type CountryLevel = { country: string; level: 0 | 1 | 2 | 3 | 4 };
type Input = CountryLevel[];
```

| Field | Meaning |
|---|---|
| `country` | ISO 3166-1 alpha-2, upper case (`BR`) |
| `level` | How strong the country's white light is, from its number of accounts (table below) |

| Level | Accounts in the country | On the globe |
|---|---|---|
| `0` | under 20 | neutral, the same as a country that is not in the list |
| `1` | 20 to 99 | the weakest light |
| `2` | 100 to 999 | |
| `3` | 1,000 to 9,999 | |
| `4` | 10,000 or more | the strongest light |

The site receives no other field. `dotLevels()` refuses the **whole** input if any entry has
another field (a count, a city, a name) or an invalid value, and the globe stays neutral. That
is deliberate: a leak in the server job must not reach the page.

## What the server will do, once KYC is live (planned, not built)

1. **Source:** the city each person gives in KYC, resolved to its country on the server. The
   city never leaves the server. Not IP address, not browser location, not wallet activity.
2. **Aggregation:** once a day, on the server, one total per country. The site never queries
   accounts and never receives the totals.
3. **Small countries stay dark:** a country with fewer than **20 accounts** is always level
   `0`, exactly like a country with none, so a light never points at a few people.
4. **Levels:** the server turns each total into a level with the table above and sends only the
   level. This file is public, so a level tells anyone the range a country is in, never the
   count. The page itself prints no ranges and no numbers.
5. **Delivery:** the array above, replaced once a day. It has to come from the site's own
   origin, or its host has to be added to `connect-src` in `src/lib/security/csp.ts`.

The input must also be decided on with LGPD in mind before it is turned on: the 20-account
floor hides small groups, but the use of KYC data for this purpose has to be in the privacy
notice.

## The dots

`src/lib/globe/country-dots.json` is written by a script; never edit it by hand:

```bash
node scripts/generate-globe-dots.mjs
```

- **Source:** Natural Earth 1:50m "Admin 0 – Countries", tag `v5.1.2`, public domain
  ([terms](https://www.naturalearthdata.com/about/terms-of-use/)). The script checks the
  file's SHA-256.
- **Placement:** 32,000 evenly spaced points on the sphere (a Fibonacci lattice); the ones on
  land are kept. Only their indices are stored, and `src/lib/globe/dots.ts` turns them back
  into positions.
- **Small countries:** a country the lattice misses (Singapore, Malta, most island states)
  takes the nearest point, so every country of the KYC form can light up. A test checks it.
- **Borders** are Natural Earth's, which shows de facto control. They are not a position of
  Niara's. Areas with no ISO code of their own use the ISO country the UN lists them under
  (Northern Cyprus → `CY`, Somaliland → `SO`); Siachen Glacier, disputed, has no dots.
