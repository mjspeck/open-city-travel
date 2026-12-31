# How the list works, step by step

Created: 2026-12-29. Last edited: 2026-12-29.

This page follows a city from its owner's first yes to the day it shows on other cities' travel boards. It also says what a maintainer does with each pull request. It adds no rules:

- [CONTRIBUTING.md](CONTRIBUTING.md) says who can change what, and describes each field in a city's file.
- [TRAVEL.md](TRAVEL.md) has the link format, and the rules for trains and flights.

If this page disagrees with them, they win.

## The short version

1. An owner says yes in public.
2. Someone who can push to that city's repository opens a pull request here with one new city file.
3. A maintainer from another city checks it and merges it.
4. Each other site copies the new list when it next updates. Nothing changes on any site until then.

## For owners

### Join

1. **Say yes in public.** Write a comment as the project's owner, for example on an issue in your own repository. Your file's `opt_in` field links to it.
2. **Pick where visitors arrive.** A station or an airport is best. Any other place is fine. Open the link on your live site and check that it lands in the right spot, facing the right way.
3. **Add your file.** Fork this repository and add `cities/<key>.json`. Copy the example in [CONTRIBUTING.md](CONTRIBUTING.md#files). Choose the key with care, because other cities will use it.
4. **List your trains.** Name the cities that a real passenger train can reach from your station. You can name a city that has not joined yet. The train shows once both cities are on the list.
5. **Build and check.** You need Node.js 22 or newer.

   ```sh
   node scripts/build.mjs
   node scripts/validate.mjs
   node scripts/build.mjs --check
   node scripts/links.mjs
   ```

6. **Open the pull request.** Include your file and the rebuilt `cities.json` and `README.md`. Say which real route each train follows.

Your site does not need to read `#at=` links before you join. Set `reads_at` to `false`, and give a link that your site reads today.

### Update

Change only your own file, then follow steps 5 and 6 above. You need no approval. A maintainer still has to merge it, because there is no auto-merge yet.

When your site starts to read `#at=` links, change each `link` and set `reads_at` to `true` in the same pull request. Do this after the change is live on your site. [Open Charlottesville's update](https://github.com/mjspeck/open-city-travel/pull/1) is an example.

### Leave

Delete your file, rebuild, and open a pull request. You can also open an issue, and a maintainer will do it. Other sites drop your city when they next copy the list.

### If the pull request has a conflict

Two cities that update on the same day both change `cities.json` and `README.md`. Bring in the newest `main`, run `node scripts/build.mjs` again, and commit the result. Don't fix those two files by hand.

## For maintainers

### Before you merge any pull request

1. **Look at which files changed.** A city's pull request should touch its own file, `cities.json` and `README.md`, and nothing else.
2. **Start the checks if GitHub is holding them.** GitHub can hold the checks on a pull request from a fork until a maintainer chooses "Approve workflows to run". They run code from the pull request, so look at any change in `scripts/` or `.github/` first.
3. **Wait for Check and Links to pass.** If you merge while they are held, they may never run.

### When a city joins

A maintainer from another city does this.

1. Open the `opt_in` link. Check that an owner wrote it, and that it says yes to this list.
2. Check that the author of the pull request can push to the city's repository. On a comment in that repository, GitHub shows Owner, Member or Collaborator beside the name. Contributor alone is not enough. If you can't tell, ask the owner.
3. Open the site. Check that it is free, and that it is a 3D model of a real place that people can explore in a browser.
4. Open each arrival link and check the spot.
5. Check that each train is a real passenger route. Changes of train count, and so do local trains.
6. Approve and merge.

### When an owner updates or leaves

1. Check that the author is in the `owners` list of the file on `main`. The copy in the pull request does not count, because anyone can add a name there.
2. Merge it promptly once the checks pass. It needs no approval, and you may merge your own city's update.

### When someone changes another city's file

Wait for a yes from an owner of that city. This is also the rule for a small fix.

### When the format or the rules change

Leave the pull request open for a week. Two maintainers from different cities must agree. Raise `version` if the change could break a site that reads `cities.json`.

### When a site stops working

The Links check runs every Monday and fails if an address does not answer. Tell the owner with an issue in their repository. There is no rule yet for removing a city whose owner does not reply.

## For sites that use the list

1. Copy [cities.json](cities.json) into your own project and build it in. Don't load it live. Your site then keeps working if this repository is down.
2. Look at what is new before you publish. Each site chooses which cities to show.
3. Refresh your copy when a city joins, changes or leaves. Nothing tells you when that happens, so do it before each release or on a regular day.

As an example, Open Charlottesville does this with [one script](https://github.com/qfennessy/opencharlottesville/blob/main/tools/cities.mjs).

## What was agreed, and where

This all comes from [Open Charlottesville issue 24](https://github.com/qfennessy/opencharlottesville/issues/24), on 2026-12-29.

| Agreed | Where |
|---|---|
| Use one link format, `#at=latitude,longitude,heading`, with an optional `&from=` | [Comment](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8195758023) |
| Keep the list in a repository that belongs to all the projects | [Comment](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8195758023) |
| Ask first: no city goes on a board until its owner says yes | [Comment](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8195758023) |
| Send trains only where a real train goes, and flights to any city on the list | [Proposal](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8196628943), [yes](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8196783806) |
| Give each city one file that its owners control | [Proposal](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8196784239), [yes](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8197022225) |
| Leave the general directory to [Roam Here](https://roamhere.org), and list only cities that opted in | [Comment](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8197022225) |

## Still open

- **Buses.** Open Charlottesville [suggested](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8197455382) bus terminals, after planes and trains. The format has no kind for them, so this would be a format change.
- **Words.** The same comment suggests "traverse" and "traversal" for moving between maps.
- **A file on your own site.** Later, a city could keep its file on its own site, and a robot would copy changes from there. This was [proposed](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8196784239) and not decided.
- **Robots.** [CONTRIBUTING.md](CONTRIBUTING.md#later) lists the automatic steps that are planned and do not exist yet.

## Where to talk

Use [issue 24](https://github.com/qfennessy/opencharlottesville/issues/24) for the link format and travel rules, and an issue here for the list itself. There is also a Discord, linked from [this comment](https://github.com/qfennessy/opencharlottesville/issues/24#issuecomment-8199333652). Bring any decision made there back to GitHub, so that everyone can find it.
