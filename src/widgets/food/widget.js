import { accessory, centeredRow, singleLine } from "../../core/accessory.js";

function portionColumn(parent, amount, label) {
  const column = parent.addStack();
  column.layoutVertically();
  column.size = new Size(21, 0);
  centeredRow(column, (row) =>
    singleLine(row, String(amount), Font.mediumSystemFont(10))
  );
  centeredRow(column, (row) => {
    singleLine(row, label, Font.systemFont(8)).textOpacity = 0.85;
  });
}

function circular(widget, totals) {
  // Neutral, translucent strokes supply contrast under the system's Lock Screen tint.
  const stroke = new Color("#ffffff", 0.52);
  widget.setPadding(0, 0, 0, 0);
  widget.addSpacer();
  centeredRow(widget, (row) => {
    const circle = row.addStack();
    circle.layoutVertically();
    circle.size = new Size(58, 58);
    circle.cornerRadius = 29;
    circle.borderWidth = 0.8;
    circle.borderColor = stroke;
    circle.setPadding(2, 2, 2, 2);
    circle.addSpacer();
    centeredRow(circle, (line) => {
      singleLine(
        line,
        totals ? totals.total + "g" : "—",
        Font.boldSystemFont(17)
      );
    });
    if (totals) {
      centeredRow(circle, (line) => {
        const divider = line.addStack();
        divider.size = new Size(34, 1);
        divider.backgroundColor = stroke;
      });
      centeredRow(circle, (line) => {
        portionColumn(line, totals.rose, "R");
        portionColumn(line, totals.bleu, "B");
      });
    } else {
      centeredRow(circle, (line) =>
        singleLine(line, "Ouvrir", Font.systemFont(9))
      );
    }
    circle.addSpacer();
  });
  widget.addSpacer();
}

export function foodWidget(family, totals) {
  const widget = accessory();
  if (family === "accessoryCircular") {
    circular(widget, totals);
  } else if (family === "accessoryInline") {
    widget.addText(
      totals
        ? totals.total + " g · R " + totals.rose + " · B " + totals.bleu
        : "— · Saisie indisponible"
    );
  } else {
    singleLine(
      widget,
      totals ? totals.total + " g" : "—",
      Font.boldSystemFont(17)
    );
    singleLine(
      widget,
      totals
        ? "R " + totals.rose + " g   B " + totals.bleu + " g"
        : "Ouvrir la saisie",
      Font.systemFont(12)
    );
  }
  widget.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
  return widget;
}
