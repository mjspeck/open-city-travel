# Contributing

Each city controls its own entry. This process comes from [Open Charlottesville's proposal](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8196784239). For a step-by-step guide, see [PROCESS.md](PROCESS.md).

## Who can join

A project can join when it is a free, live 3D model of a real place that people can explore in a browser, and its owner wants it on the list. The project needs a GitHub repository so that we can check who speaks for it.

## Who can change what

| Change | How | Who says yes |
|---|---|---|
| Join | A pull request that adds one file, from someone who can push to the city's own repository | One maintainer from another city |
| Update your own city | A pull request that changes only your file | Nobody. It needs no approval |
| Leave | A pull request that deletes your file | Nobody. It needs no approval |
| Change someone else's city | A pull request or an issue | An owner of that city |
| Change the format or the shared rules | A pull request that stays open for a week | Two maintainers from different cities |

- There is no auto-merge yet. Until there is, a maintainer merges an owner's own update or removal promptly once the checks pass.
- Ownership comes from the `owners` list in the file already on `main`. Adding your name in a pull request does not make you an owner.
- Never edit another city's file to add a train connection. List that city in your own file.
- If you would rather not open a pull request to leave, an owner can open an issue and a maintainer will remove the file.

## While there are few maintainers

Today there are two maintainers, [mjspeck](https://github.com/mjspeck) and [qfennessy](https://github.com/qfennessy). These stand-ins apply until there are enough maintainers for the table above:

- **Joining:** the current maintainer approves. If the maintainer is joining with their own city, an owner of another listed city approves.
- **Format and rules:** the pull request still stays open for a week. The maintainer asks the owners of listed cities for their views and merges if no owner has an open objection.

## Maintainers

The aim is at least three maintainers from three different cities. After that, the repository moves to a shared GitHub organization. Open an issue if you want to help.

## Files

Each city has one file, `cities/<key>.json`. [cities.schema.json](cities.schema.json) describes each field under `$defs.city`.

`cities.json` and `README.md` are generated from those files. For now, include the regenerated copies in your pull request. There is no bot to build them after a merge yet.

1. Add, edit or delete `cities/<key>.json`.
2. Run `node scripts/build.mjs`. You need Node.js 22 or newer and nothing else.
3. Open a pull request.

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
  "roamhere_id": "open-example",
  "owners": ["example"],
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

- `key` is lowercase letters, digits and hyphens, and matches the file name. Keep it once chosen, because other cities use it. If another station already lists your city in `trains`, use that key.
- All addresses must start with `https://`. `repo` is the root of a GitHub repository.
- `description` is one plain line of at most 140 characters.
- `roamhere_id` is optional. It is your place's id in [Roam Here](https://github.com/ivo/roamhere). Leave it out if you are not listed there.
- `owners` lists the GitHub usernames of the people who may change the file.
- `opt_in` links to a public statement by an owner that the project joins. A comment on an issue in your repository works well. You can also link to your joining pull request once it exists.
- `reads_at` says whether the live site reads the `#at=` format in [TRAVEL.md](TRAVEL.md). If true, each `link` must end in `#at=` with the same numbers as `lat`, `lon` and `heading`.
- `kind` is `station`, `airport` or `other`.
- `heading` is degrees clockwise from north, from 0 up to but not including 360.
- `link` is the full address of the spot, in a format the live site reads today. Leave out `from`.
- `trains` is required for stations and not allowed elsewhere. List the keys of cities that a real passenger train can reach. You may include a city that has not joined yet. Use `[]` if there are none. Say in the pull request which real route connects them.

## Checks

```sh
node scripts/validate.mjs
node scripts/build.mjs --check
node scripts/links.mjs
```

GitHub runs these on every pull request, and checks the links again each week. A maintainer checks ownership by hand. To change the text around the table, edit `scripts/build.mjs`.

## Later

These are planned and do not exist yet:

- **Auto-merge** for an owner's changes to their own file. The check would read ownership from `main` and treat pull request files as data without running their code.
- **A bot that builds** `cities.json` and `README.md` after each merge, so pull requests touch only one city's file.
- **Daily link checks.** A city that has been down for seven days would be hidden from travel boards and its owner told. It would come back when the link works.
- **Arrival-area checks** that each arrival place is inside the city's own area.

## License of contributions

By contributing, you agree that list data and text go under [CC0 1.0](LICENSE) and code goes under the [MIT license](LICENSE-MIT).
