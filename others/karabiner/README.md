# Karabiner rules

## Set up SpaceFN on a new Mac

Install [Karabiner-Elements](https://karabiner-elements.pqrs.org/) 17, finish its
permission prompts and clone this repository to `~/dotfiles`. Choose one method below.

### Link both rule files (recommended)

Run these commands to make the layer and its Ctrl+H/L companion available in
[Karabiner's rule library](https://karabiner-elements.pqrs.org/docs/json/location/).

```sh
assets="$HOME/.config/karabiner/assets/complex_modifications"
mkdir -p "$assets"
ln -s "$HOME/dotfiles/others/karabiner/spacefn.js" "$assets/"
ln -s "$HOME/dotfiles/others/karabiner/karabiner_complex_rules.json" "$assets/"
```

1. Open **Karabiner-Elements Settings → Complex Modifications → Add predefined rule**.
2. Search for `SpaceFN` and enable **SpaceFN Layer** and **SpaceFN + Ctrl + H/L → Option + Left/Right**.
3. In the active rules, place the Ctrl+H/L companion and any dedicated Space shortcuts
   above **SpaceFN Layer** so they take priority.

### Paste just the layer

Copy the [JavaScript rule](spacefn.js) to the clipboard.

```sh
pbcopy < ~/dotfiles/others/karabiner/spacefn.js
```

In **Complex Modifications**, select
[Add your own rule using JavaScript](https://karabiner-elements.pqrs.org/docs/manual/configuration/add-your-own-complex-modifications-js/).
Replace the sample code with the clipboard contents and press **⌘S**. This adds only
**SpaceFN Layer**. The Ctrl+H/L companion lives in [the JSON file](karabiner_complex_rules.json).

### Optional Space+Enter shortcut

To center the pointer in the focused window, install the Xcode Command Line Tools
and build the [center-mouse helper](center-mouse.swift).

```sh
~/dotfiles/others/karabiner/build.sh
~/.local/bin/center-mouse --request-access
```

Grant Accessibility access when prompted. The rest of SpaceFN works without the helper.

## Update and validate rules

Karabiner copies each rule into the profile when added. After editing a linked file,
remove and re-add the affected rule, then check its position. For a pasted rule,
replace the code in the editor and save again.

To validate the assets without changing the profile, run these commands from this directory.

```sh
cli=/Applications/Karabiner-Elements.app/Contents/Helpers/karabiner_cli
"$cli" --lint-complex-modifications 'karabiner_complex_rules.json' 'spacefn.js'
"$cli" --eval-js-to-json spacefn.js
```

## Tab → Option

Tap Tab alone to send Tab. Press another key while Tab is down to use Left Option
immediately. Releasing Tab ends the modifier, even if the other key is still down.
Keep the Alacritty/Ghostty tmux shortcuts above **Tab → Option (mod-tap)**.

## SpaceFN checks

Edit `bindings` to add a key and `shiftBindings` to override its shifted action. The
generator derives the chord rules, held layer and typing exclusions from these mappings.
The separate modifier list reserves Tab for its optional mod-tap rule.

| Input | Expected result |
| --- | --- |
| Space down, J down, Space up, J up within 200 ms | Space then J |
| Space down, J down, J up, Space up within 200 ms | Down arrow |
| Space down, W down within 200 ms | Space then W immediately |
| Hold Space past 200 ms, then W | W only |
| Hold Space and tap J, K, H | Down, Up, Left |
| Space, then Ctrl and H or L | Option+Left or Option+Right |
| Space, then Shift and M or I | Horizontal scroll |
| Right Shift held before Space | Existing Hyper+Space shortcut |

Permissive Hold applies to plain typing and Left Shift. Other pre-held modifiers keep
the original shortcuts. Pressing a modifier after Space selects the layer immediately.
When a mapped key and Space are both held across 200 ms, Karabiner ends the first
action on the first release and clears the layer on the last release. If Space comes
up first, release the other key before resuming typing.
