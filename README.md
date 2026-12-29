# sirishortcuts

A searchable directory of useful Siri shortcuts, with the steps to build each one yourself.

**Use it: https://sirishortcuts.github.io**

- 20 starter shortcuts for iPhone, iPad, Apple Watch and Mac
- Search by task or by action, and filter by category or device
- Anyone can add one with a small JSON file

The starter shortcuts have not been confirmed on a device yet, and each one says so. Trying one and adding a `tested` value is a great first contribution.

## Add a shortcut

1. Create `shortcuts/your-shortcut.json`:

   ```json
   {
     "name": "What you say to Siri",
     "category": "Daily",
     "description": "One line on what it does.",
     "devices": ["iPhone"],
     "steps": [
       { "action": "Dictate Text" },
       { "action": "Show Result", "detail": "Show the Dictated Text." }
     ],
     "tip": "Optional advice.",
     "tested": "iPhone, iOS 26",
     "author": "yourname"
   }
   ```

2. Run `npm run build`, then commit your file and `shortcuts.json`.
3. Open a pull request.

Categories: Daily, Home, Travel, Work, Health, Money, Photos, Accessibility, Fun.
`tip`, `tested`, `author` and `icloud` are optional. `icloud` takes a shared iCloud shortcut link.
Remove passwords, addresses and phone numbers from a shortcut before you share it.

## Use the data

Everything is in one file: `https://sirishortcuts.github.io/shortcuts.json`

## Develop

```sh
npm run build   # rebuild shortcuts.json, needs Node 20 or later
npm test        # validate every file
npm start       # http://localhost:8000
```

An independent project, not affiliated with or endorsed by Apple.

## License

MIT
