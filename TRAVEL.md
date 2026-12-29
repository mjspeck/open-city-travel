# Travel between cities

> **Draft under discussion.** These rules are not final. Suggest changes in [Open Charlottesville issue 24](https://github.com/qfennessy/opencharlottesville/issues/24).

A visitor picks another city on a departures board or in a menu, and that city's own site opens. Each project keeps its own site, code and data.

This page builds on [Links between city walks](https://github.com/qfennessy/opencharlottesville/blob/de9bf85b819206206603f43e11b6f85b4701dc91/docs/city-links.md), written by the Open Charlottesville project. Thanks to them for the link format and the first plan.

## The link

```
https://<site address>#at=<latitude>,<longitude>,<heading>&from=<key>
```

| Part | Meaning | Example |
|---|---|---|
| latitude, longitude | Map degrees (WGS84). Five decimals is about 1 m. | `38.03170,-78.49173` |
| heading | Which way the visitor faces, in degrees clockwise from north. Leave it out for north. | `208` |
| from | Optional. The `key` of the city the visitor came from, for a way back. | `charlottesville` |

Example: `#at=38.03170,-78.49173,208&from=open-dc`

## What a site should do

1. Put the visitor on the nearest street or path, facing the heading.
2. If the spot is outside the map, open the normal start and say so.
3. If `from` names a city on the site's own list, offer a link back. Ignore any other value. Never build a link from the text in `from`.
4. Do not record where visitors came from.

## Rules

The train and flight rules were [agreed with Open Charlottesville](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8196783806).

- **Ask first.** No city goes on a travel board until its owner says yes. The `opt_in` field links to that yes.
- **Trains** go only to cities that a real passenger train can reach. Changes of train count, including changes to local trains such as a subway or tram. Each station lists those cities in `trains`.
- **Both ends must have joined.** A station may list the key of a city that has not joined yet. Show a train connection only if that key is in the list.
- **Flights** may go to any opted-in city. They do not need a real route.
- **No airport on the map?** A city may offer flights from a menu.
- **Copy the list at build time.** Each site keeps its own copy of [cities.json](cities.json), so its pages load nothing from this repository or from other cities.

## Using the list

- Every entry in `cities.json` has opted in. Each site picks which of them to show.
- Check `version` before you use the file. It goes up when a change could break older sites. Keep your previous copy if you do not know the version.
- Send visitors to an arrival place's `link`. It uses the format that city reads today.
- Add `&from=<your key>` only when `reads_at` is true.
- When a train arrives, prefer a station. When a flight arrives, prefer an airport. Otherwise use any arrival place.
- Check the links when you build, and hide a city whose site is gone.

## Everything else

Everything else is up to each project's maintainers. That includes doors, entering buildings, crossings between neighboring cities, and how a board or menu looks.
