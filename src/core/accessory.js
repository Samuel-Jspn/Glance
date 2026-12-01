// Horizontal spacers also center text inside a vertical WidgetStack.
export function centeredRow(parent, populate) {
  const row = parent.addStack();
  row.layoutHorizontally();
  row.addSpacer();
  populate(row);
  row.addSpacer();
}

export function singleLine(container, value, font) {
  const text = container.addText(value);
  text.font = font;
  text.lineLimit = 1;
  text.minimumScaleFactor = 0.65;
  return text;
}

export function accessory() {
  const widget = new ListWidget();
  widget.addAccessoryWidgetBackground = false;
  widget.url = URLScheme.forRunningScript();
  return widget;
}
