// Karabiner evaluates this rule with Duktape. Keep the Ctrl+H/L companion above it.
function main() {
  var term = 200
  var space = { key_code: 'spacebar' }
  var any = { optional: ['any'] }
  var typing = { optional: ['left_shift', 'caps_lock'] }
  var shifted = { mandatory: ['left_shift'], optional: ['caps_lock'] }
  var bindings = {
    escape: { key_code: 'grave_accent_and_tilde' },
    h: { key_code: 'left_arrow' },
    j: { key_code: 'down_arrow' },
    k: { key_code: 'up_arrow' },
    l: { key_code: 'right_arrow' },
    comma: { key_code: 'home' },
    period: { key_code: 'end' },
    n: { key_code: 'page_down' },
    p: { key_code: 'page_up' },
    m: { mouse_key: { vertical_wheel: 128 } },
    i: { mouse_key: { vertical_wheel: -128 } },
    semicolon: { mouse_key: { x: -1536 } },
    slash: { mouse_key: { y: 1152 } },
    open_bracket: { mouse_key: { y: -1152 } },
    quote: { mouse_key: { x: 1536 } },
    u: { pointing_button: 'button1' },
    o: { pointing_button: 'button2' },
    return_or_enter: { shell_command: '"$HOME/.local/bin/center-mouse"' }
  }
  var shiftBindings = {
    m: { mouse_key: { horizontal_wheel: 64 } },
    i: { mouse_key: { horizontal_wheel: -64 } },
    semicolon: { mouse_key: { x: -3072 } },
    slash: { mouse_key: { y: 2304 } },
    open_bracket: { mouse_key: { y: -2304 } },
    quote: { mouse_key: { x: 3072 } }
  }
  var row = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'hyphen', 'equal_sign']
  row.forEach(function (key, index) {
    bindings[key] = { key_code: 'f' + (index + 1) }
  })

  function set(name, value) {
    return { set_variable: { name: name, value: value } }
  }

  function active(name) {
    return [{ type: 'variable_if', name: name, value: 1 }]
  }

  var chords = []
  var layer = []
  var enable = set('spacefn', 1)
  var disable = set('spacefn', 0)

  function pair(key, modifiers, options, output) {
    options.key_down_order = 'strict'
    chords.push({
      type: 'basic',
      from: {
        simultaneous: [space, { key_code: key }],
        simultaneous_options: options,
        modifiers: modifiers
      },
      parameters: { 'basic.simultaneous_threshold_milliseconds': term },
      to: output
    })
  }

  function bind(key, output, withShift) {
    // A nested tap or expiry of the tapping term selects the layer. End the
    // action on the first release but keep the layer for subsequent keys.
    pair(key, withShift ? shifted : typing, {
      key_up_order: 'strict_inverse',
      to_after_key_up: [disable]
    }, [enable, output])

    layer.push({
      type: 'basic',
      conditions: active('spacefn'),
      from: {
        key_code: key,
        modifiers: withShift ? { mandatory: ['shift'], optional: ['any'] } : any
      },
      to: [output]
    })
  }

  // More specific Shift matches precede both the base action and the roll.
  Object.keys(shiftBindings).forEach(function (key) {
    bind(key, shiftBindings[key], true)
  })
  var keys = Object.keys(bindings)
  keys.forEach(function (key) {
    bind(key, bindings[key], false)
    // Space released first. Keep the letter down until its physical release.
    pair(key, typing, { key_up_when: 'all' }, [space, { key_code: key }])
  })

  var modifiers = [
    'left_shift', 'right_shift', 'left_control', 'right_control',
    'left_option', 'right_option', 'left_command', 'right_command',
    'caps_lock', 'tab', 'spacebar'
  ]
  var excluded = keys.concat(modifiers).map(function (key) {
    return { key_code: key, modifiers: any }
  })

  // The simultaneous rules already waited for the term or an interrupting
  // key. Only a key queued with Space should turn this hold back into text.
  var pending = active('spacefn_pending')
  var clear = set('spacefn_pending', 0)
  var trigger = {
    type: 'basic',
    from: { key_code: 'spacebar', modifiers: typing },
    parameters: {
      'basic.to_if_alone_timeout_milliseconds': term,
      'basic.to_if_held_down_threshold_milliseconds': 0
    },
    to: [enable, set('spacefn_pending', 1)],
    to_if_held_down: [clear],
    to_if_alone: [space],
    to_if_other_key_pressed: [
      { other_keys: excluded, to: [] },
      {
        other_keys: [{ any: 'key_code', modifiers: typing }],
        to: [
          { set_variable: disable.set_variable, conditions: pending },
          { key_code: 'spacebar', repeat: false, conditions: pending }
        ]
      }
    ],
    to_after_key_up: [disable, clear]
  }

  // Preserve immediate modified shortcuts outside the typing path.
  var modifiedSpace = {
    type: 'basic',
    from: { key_code: 'spacebar', modifiers: any },
    to: [{ set_variable: { name: 'spacefn', value: 1, key_up_value: 0 } }],
    to_if_alone: [space]
  }

  return {
    description: 'SpaceFN Layer',
    manipulators: chords.concat([trigger, modifiedSpace], layer)
  }
}

main()
