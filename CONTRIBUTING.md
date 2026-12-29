# Contributing

All project data lives in [cities.json](cities.json). [cities.schema.json](cities.schema.json) describes each field. `README.md` is generated, so do not edit it by hand.

If you would rather not edit files, open an issue with the links instead.

## Add or change a project

1. Check that the project meets [What qualifies](README.md#what-qualifies).
2. Add or edit its entry in `cities.json`. Order does not matter.
3. Run `node scripts/readme.mjs`. You need Node.js 22 or newer and nothing else.
4. Open a pull request with both files.

```json
{
  "key": "example",
  "name": "Open Example",
  "city": "Example",
  "region": "Some Region",
  "country": "Some Country",
  "url": "https://example.org/",
  "repo": "https://github.com/example/open-example",
  "description": "A walkable 3D Example built from public data.",
  "status": "live"
}
```

- `key` is lowercase letters, digits and hyphens. Keep it once chosen, because other cities use it in links.
- `region` and `country` should match the spelling already in the file.
- `url` and `repo` must start with `https://`. A `coming-soon` project may leave out `url`.
- `description` is one plain line of at most 140 characters.
- `status` is `live` or `coming-soon`.

## Opt in to travel

Only the owner of a live project can opt in. Add a `travel` section to its entry:

```json
"travel": {
  "opt_in": "https://github.com/example/open-example/issues/1#issuecomment-123",
  "reads_at": true,
  "arrivals": [
    {
      "name": "Central Station",
      "kind": "station",
      "lat": 10.12345,
      "lon": 20.12345,
      "heading": 90,
      "link": "https://example.org/walk/#at=10.12345,20.12345,90",
      "trains": ["another-city"]
    }
  ]
}
```

- `opt_in` links to a public statement by the owner that the project joins travel. A comment on an issue in the project's repository works well. If you open the pull request from the owner's account, you can link to that pull request once it exists.
- `reads_at` says whether the site reads the `#at=` format in [TRAVEL.md](TRAVEL.md). If true, each `link` must end in `#at=` with the same numbers as `lat`, `lon` and `heading`.
- `kind` is `station`, `airport` or `other`.
- `heading` is degrees clockwise from north, from 0 up to but not including 360.
- `link` is the full address of the spot, in the format the site reads today. Leave out `from`.
- `trains` is required for stations and not allowed elsewhere. List the keys of opted-in cities that a real passenger train can reach. Use `[]` if there are none.

Train links go one way. When a new city joins, add its key to the `trains` of existing stations that can reach it, in the same pull request. Say in the pull request which real route connects them.

## Remove a project

Owners can ask for removal in an issue or a pull request. To leave travel only, delete the `travel` section. In both cases, also delete the key from every other station's `trains`.

## Checks

```sh
node scripts/validate.mjs
node scripts/readme.mjs --check
node scripts/links.mjs
```

GitHub runs these on every pull request, and checks the links again each week. To change the text around the list, edit `scripts/readme.mjs`.

## License of contributions

By contributing, you agree that list data and text go under [CC0 1.0](LICENSE) and code goes under the [MIT license](LICENSE-MIT).
