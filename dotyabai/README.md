# Yabai layout setup

This configuration provides two display-aware layouts:

- `single-stack` puts every eligible tiled window in one native yabai stack.
- `two-stack` uses left/right stacks on landscape displays and top/bottom
  stacks on portrait displays.

The display shape chooses the two-stack orientation. The display's logical
workspace area chooses the initial layout and spacing profile.

## Display policy

Classification uses the scaled macOS logical workspace before padding:
`width × height`.

| Area class | Logical area | Top | Other edges | Gap | New-space default |
| --- | ---: | ---: | ---: | ---: | --- |
| Compact | `< 3,500,000` | `6` | `8` | `8` | `single-stack` |
| Roomy | `>= 3,500,000` | `6` | `12` | `10` | `two-stack` |

Landscape means `W >= H`; portrait means `H > W`. Rotating a display preserves
its area class while changing the orientation of a selected two-stack layout.

## Layouts

Windows in the same brackets share one stack leaf. The rightmost entry is the
visible member in these examples.

Native single stack:

```text
[A, B, C]
```

Landscape two-stack:

```text
[A, B] | [C, D]
  left     right
```

Portrait two-stack:

```text
top:    [A, B]
        ------
bottom: [C, D]
```

A selected `two-stack` needs at least two eligible windows. With one, the
selection remains stored but the BSP space temporarily presents the window
using the current single-stack sizing:

```text
[padding] [A] [padding]
```

Floating, minimized, hidden, and ignored windows are not candidates. The
ignore list is authoritative: an ignored application remains excluded even if
yabai currently reports one of its windows as tiled.

## Single-stack sizing

Single-stack sizing follows this order:

1. Portrait displays target `80%` of logical height.
2. Landscape displays target the saved single-stack width, defaulting to `85%`
   of logical width on roomy non-ultrawide displays, `65%` on roomy ultrawide
   displays, and the full padded width on compact displays.
   Saved width preferences take precedence. Reset uses the current display default.

Centered padding cannot shrink below the active base profile. Horizontal
centering keeps both sides at least `8` compact or `12` roomy. Portrait
centering keeps at least `6` above and `8` compact or `12` roomy below.

## Selection and persisted state

`Alt-T` toggles the current space between single-stack and two-stack.

Preferences follow positional labels such as `space-2`. A saved stack selection
survives changes in display area. Spaces without a saved selection use the
current display's area-class default. Two-stack orientation follows the current
display shape.

Four ratios persist independently:

| Ratio | Default | Range |
| --- | ---: | --- |
| Landscape single-stack width | Full padded width on compact, `0.85` roomy non-ultrawide, `0.65` roomy ultrawide | `0.30` to the base-padding maximum |
| Portrait single-stack height | `0.90` | `0.30` to the base-padding maximum |
| Landscape left/right split | `0.50` | `0.10–0.90` |
| Portrait top/bottom split | `0.50` | `0.10–0.90` |

Changing orientation does not overwrite the other orientation's ratio.

## Arrivals and removals

Arrivals include newly created, moved-in, deminimized, un-floated, newly
unignored, and application-visible windows.

Native single-stack handles arrivals directly. In two-stack, the global
`first` insertion point and `first_child` placement produce the desired
two-window bootstrap:

```text
landscape: [B] | [A]

portrait:  [B]
           ---
           [A]
```

The existing solo window `A` becomes the stable second stack (right or bottom);
the arrival `B` becomes the first stack (left or top). Later arrivals join the
first stack and become visible without disturbing the second stack.

Closing, hiding, minimizing, floating, ignoring, or moving away a window
removes it from the candidate set. If a stack empties while at least two
candidates remain, reconciliation reseeds it from the surviving stack. With
one candidate, the selected two-stack returns to its temporary single-window
presentation.

Moving a window to another space follows and reconciles the destination
immediately. The inactive source is repaired lazily when it next becomes
active.

## Focus and movement

- `Alt-H/L` focuses west/east. At an edge it focuses the previous/next space
  and wraps.
- `Alt-J/K` first focuses south/north, then cycles forward/backward through the
  current stack and wraps.
- In a horizontal two-stack, `Alt-Shift-H/L` moves to the left/right stack.
- In a vertical two-stack, `Alt-Shift-J/K` moves to the bottom/top stack.

Moving toward the current stack, or using a direction that does not apply to
the current arrangement, is a no-op. Moving the final source member preserves
two populated stacks: one member on each side swaps, while a multi-member
destination supplies a replacement to reseed the vacated stack. The explicitly
moved window remains focused.

Animation skipping defaults to off to avoid cross-display focus jumps. App shortcuts
and SketchyBar clicks enable it temporarily for windows on invisible spaces on the
currently focused display. Cross-display window switches use the normal macOS animation.
Native Cmd-Tab, Dock activation, and `focus recent` keep the default behavior.

`focus-target.sh` coordinates toggles with space/display navigation. Newer requests
supersede older ones, and background cleanup restores off without blocking navigation
or changing a newer request's setting. Known window and space details are reused to
avoid duplicate queries. This requires Bash 5 and macOS `lockf`.

Space shortcuts returning to an already-visible space on another display focus the
first eligible window in macOS window order. Sticky helpers and nonstandard or
invisible windows are excluded. One final query checks that the window still belongs
to the destination and remains eligible; there are no retries or polling. Hidden
destinations retain native space switching. Empty destinations also use native focus;
if windows exist but none qualify, the shortcut leaves focus unchanged and reports an
error rather than activating a helper on another space.

## Resize, repair, and reset

Tiled resizing changes the applicable saved ratio by `0.05`, or `0.20` with
Shift. Resizing a focused two-stack region changes that region's share.
Temporary single-window presentation changes the applicable single-stack ratio
rather than the saved split. Landscape single-stack resizes its centered width. Growing past the maximum
snaps to the base padded area, with `8px` per side on compact displays and
`12px` per side on roomy displays.

Floating windows resize by `80px`, or `320px` with Shift. Raw mouse or yabai
tree resizing is not persisted; `Alt-R` reapplies the saved ratio. `Alt-0`
resets all four ratios to their defaults and repairs without otherwise changing
the selected layout.

## Keybindings

### Focus and close

| Shortcut | Action |
| --- | --- |
| `Alt-H/L` | Focus west/east; otherwise previous/next space with wrap |
| `Alt-J/K` | Focus south/north; otherwise next/previous stack member with wrap |
| `Cmd-W` | Close normally; repair stale focus in Notes, Messages, Finder, and Calendar |
| `Escape` in Antinote | Focus the recent yabai window |

### Layout, resize, and float

| Shortcut | Action |
| --- | --- |
| `Alt-T` | Toggle single-stack/two-stack using the current display shape |
| `Alt-R` | Repair/reapply while preserving saved ratios |
| `Alt-0` | Reset all four ratios and repair |
| `Alt-I` | Show layout distribution, ratio, and repair status |
| `Alt--` / `Alt-=` | Shrink/grow the focused float or tiled arrangement |
| `Alt-Shift--` / `Alt-Shift-=` | Shrink/grow with the accelerated step |
| `Alt-C` | Center an unmatched float; toggle a centered float back to tiled |
| `Alt-Return` | Fill an unmatched float; toggle a filled float back to tiled |

### Move windows

| Shortcut | Action |
| --- | --- |
| `Alt-Shift-H/J/K/L` | Move to left/bottom/top/right stack when applicable |
| `Cmd-Alt-H/L` | Move to previous/next space and follow |
| `Ctrl-Cmd-1..9` | Move to `space-1..9` and follow |

### Focus spaces

Displays are labeled by physical left-to-right order. Spaces are labeled
across displays from left to right, then by Mission Control order.

| Shortcut | Action |
| --- | --- |
| `Ctrl-1..9` | Focus `space-1..9` |

### Focus or open applications

| Shortcut | Application |
| --- | --- |
| `Cmd-Alt-Ctrl-S` | Slack |
| `Cmd-Alt-Ctrl-T` | Alacritty |
| `Cmd-Alt-Ctrl-Shift-T` | Ghostty |
| `Cmd-Alt-Ctrl-C` | ChatGPT |
| `Cmd-Alt-Ctrl-B` | Arc |
| `Cmd-Alt-Ctrl-D` | Discord |
| `Cmd-Alt-Ctrl-F` | Find My |
| `Cmd-Alt-Ctrl-M` | Messages |

### Maintenance and ignore rules

| Shortcut | Action |
| --- | --- |
| `Alt-Shift-R` | Restart yabai and report readiness |
| `Alt-D` | Refresh display and space labels |
| `Alt-.` | Toggle the focused application's ignore rule |

## Operational notes

- `scripts/apply-layout.sh` is the canonical reconciliation entry point.
- `scripts/inspect-layout.sh` reports layout status through a notification.
- `yabairc` owns the global arrival defaults:
  `window_insertion_point first` and `window_placement first_child`.
- Signals reconcile the active space on window, application visibility, space,
  and display changes. Overlapping runs share a lock and pending rerun.
- Startup, system wake, and changes to the display or space set wait for
  matching topology queries, verify the labels, then reconcile visible spaces.
- Leaving the Mission Control overview runs the same refresh so dragging
  desktops into a new order updates numbered shortcuts, layouts, and SketchyBar.
- Per-label layout state defaults to
  `~/.local/state/yabai/layout-space-N.json`.
