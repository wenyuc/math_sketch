const canvas = document.getElementById("drawing-canvas");
const layer = document.getElementById("geometry-layer");
const previewLayer = document.getElementById("preview-layer");
const emptyState = document.getElementById("empty-state");
const selectionStatus = document.getElementById("selection-status");
const canvasCount = document.getElementById("canvas-count");
const lineWidthInput = document.getElementById("line-width");
const lineWidthValue = document.getElementById("line-width-value");
const curveControls = document.getElementById("curve-controls");
const curveOpeningInput = document.getElementById("curve-opening");
const curveOpeningValue = document.getElementById("curve-opening-value");
const curveOpeningLabel = document.getElementById("curve-opening-label");
const curveLengthInput = document.getElementById("curve-length");
const curveLengthValue = document.getElementById("curve-length-value");
const curveLengthLabel = document.getElementById("curve-length-label");
const textInput = document.getElementById("text-content");
const textSizeInput = document.getElementById("text-size");
const textSizeValue = document.getElementById("text-size-value");
const vertexLabelButton = document.getElementById("vertex-label-toggle");
const midpointButton = document.getElementById("midpoint-toggle");
const angleBisectorButton = document.getElementById("angle-bisector-toggle");
const altitudeButton = document.getElementById("altitude-toggle");
const canvasFileInput = document.getElementById("canvas-file-input");

const svgNamespace = "http://www.w3.org/2000/svg";
const canvasFileFormat = "math-sketch-canvas";
const canvasFileVersion = 1;
const allowedSvgTags = new Set(["circle", "ellipse", "g", "path", "polygon", "rect", "text"]);
const allowedSvgAttributes = new Set([
  "class", "cx", "cy", "d", "dominant-baseline", "height", "points", "r", "rx", "ry",
  "text-anchor", "transform", "width", "x", "y",
]);
const allowedDataAttributes = new Set([
  "data-altitude-for", "data-altitude-vertex", "data-annotation-for", "data-axis",
  "data-axis-x", "data-axis-y", "data-font-size", "data-id", "data-length",
  "data-midpoint-for", "data-name", "data-offset", "data-opening", "data-part",
  "data-scale", "data-type", "data-vertices", "data-with-axes", "data-x", "data-y",
]);
const allowedSvgClasses = new Set([
  "axis", "axis-draggable", "axis-hit", "axis-label", "axis-origin", "dashed-line",
  "geometry", "geometry-part", "graph-part", "mark", "midpoint-marker", "shape-fill",
  "shape-no-fill", "solid-dot", "vertex-label",
]);
const transientSvgClasses = new Set(["has-part-selection", "is-part-selected", "is-selected"]);
const allowedSvgStyles = new Set(["--line-width", "font-size"]);
const allowedGeometryTypes = new Set([
  "circle", "coordinates", "dashSegment", "ellipse", "ellipseVertical", "equilateral",
  "hyperbolaHorizontal", "hyperbolaVertical", "isosceles", "isoscelesTrapezoid",
  "midpointMarker", "numberline", "obtuseTriangle", "parabolaDown", "parabolaLeft",
  "parabolaRight", "parabolaUp", "point", "quadrilateral", "rectangle", "rightIsosceles",
  "rightTrapezoid", "rightTriangle", "scalene", "segment", "square", "tallRectangle",
  "text", "vertexLabel", "freeCurve",
]);

const shapes = {
  point: {
    name: "点",
    markup: '<circle class="solid-dot" cx="0" cy="0" r="6"/><text x="12" y="-10">A</text>',
  },
  numberline: {
    name: "数轴",
    markup: '<path class="axis shape-no-fill" d="M-125 0H125m-10-8 10 8-10 8"/><path class="mark shape-no-fill" d="M-100-8v16m-50-8h200m-150-5v10m50-10v10m50-10v10m50-10v10"/><text x="-105" y="29">−2</text><text x="-55" y="29">−1</text><text x="-3" y="29">0</text><text x="47" y="29">1</text><text x="97" y="29">2</text>',
  },
  scalene: {
    name: "斜三角形",
    markup: '<polygon class="shape-fill" points="-90,72 -22,-78 92,72"/>',
  },
  isosceles: {
    name: "等腰三角形",
    markup: '<polygon class="shape-fill" points="-78,72 0,-90 78,72"/>',
  },
  equilateral: {
    name: "等边三角形",
    markup: '<polygon class="shape-fill" points="-87,50 0,-100 87,50"/>',
  },
  rightTriangle: {
    name: "直角三角形",
    markup: '<path class="shape-fill" d="M-85 75V-75L90 75Z"/><path class="shape-no-fill mark" d="M-85 55h20v20"/>',
  },
  rightIsosceles: {
    name: "等腰直角三角形",
    markup: '<path class="shape-fill" d="M-75 75V-75L75 75Z"/><path class="shape-no-fill mark" d="M-75 52h23v23"/>',
  },
  obtuseTriangle: {
    name: "钝角三角形",
    markup: '<path class="shape-fill" d="M-110 45L110 45 0-25Z"/>',
  },
  rectangle: {
    name: "矩形",
    markup: '<rect class="shape-fill" x="-100" y="-65" width="200" height="130"/>',
  },
  tallRectangle: {
    name: "高矩形",
    markup: '<rect class="shape-fill" x="-55" y="-90" width="110" height="180"/>',
  },
  square: {
    name: "正方形",
    markup: '<rect class="shape-fill" x="-75" y="-75" width="150" height="150"/>',
  },
  rightTrapezoid: {
    name: "直角梯形",
    markup: '<path class="shape-fill" d="M-85-70H40L85 70H-85Z"/>',
  },
  isoscelesTrapezoid: {
    name: "等腰梯形",
    markup: '<path class="shape-fill" d="M-52-70H52L90 70H-90Z"/>',
  },
  quadrilateral: {
    name: "一般凸四边形",
    markup: '<path class="shape-fill" d="M-90-48L32-78 93 48-40 78Z"/>',
  },
  circle: {
    name: "圆",
    markup: '<circle class="shape-fill" cx="0" cy="0" r="78"/>',
  },
  ellipse: {
    name: "椭圆",
    markup: '<ellipse class="shape-fill" cx="0" cy="0" rx="112" ry="66"/>',
  },
  ellipseVertical: {
    name: "椭圆（焦点在y轴）",
    markup: '<ellipse class="shape-fill" cx="0" cy="0" rx="66" ry="112"/>',
  },
  hyperbolaHorizontal: {
    name: "双曲线（焦点在x轴）",
    markup: "",
  },
  hyperbolaVertical: {
    name: "双曲线（焦点在y轴）",
    markup: "",
  },
  parabolaUp: {
    name: "向上抛物线",
    markup: '<path class="shape-no-fill" d="M-105 78Q0-150 105 78"/>',
  },
  parabolaDown: {
    name: "向下抛物线",
    markup: '<path class="shape-no-fill" d="M-105-78Q0 150 105-78"/>',
  },
  parabolaLeft: {
    name: "向左抛物线",
    markup: '<path class="shape-no-fill" d="M78-105Q-150 0 78 105"/>',
  },
  parabolaRight: {
    name: "向右抛物线",
    markup: '<path class="shape-no-fill" d="M-78-105Q150 0-78 105"/>',
  },
  coordinates: {
    name: "直角坐标系",
    markup: '<g class="axis-draggable geometry-part" data-axis="x"><path class="axis-hit" d="M-120 0H125"/><path class="axis shape-no-fill" d="M-120 0H125m-10-8 10 8-10 8"/><path class="mark shape-no-fill" d="M-100-5v10m20-5v-5m20 5v-5m20 5v-5m20 5v-5m20 5v-5m20 5v-5m20 5v-5m20 5v-5"/><text x="128" y="5">x</text></g><g class="axis-draggable geometry-part" data-axis="y"><path class="axis-hit" d="M0 95V-100"/><path class="axis shape-no-fill" d="M0 95V-100m-8 10 8-10 8 10"/><path class="mark shape-no-fill" d="M-5 80h10m-5-20h5m-5-20h5m-5-20h5m-5-20h5m-5-20h5m-5-20h5"/><text x="5" y="-105">y</text></g><g class="axis-origin"><circle class="solid-dot" cx="0" cy="0" r="4"/><text class="axis-label" x="8" y="16">O</text></g>',
  },
};

const vertexPositions = {
  scalene: [[-22, -78], [-90, 72], [92, 72]],
  isosceles: [[0, -90], [-78, 72], [78, 72]],
  equilateral: [[0, -100], [-87, 50], [87, 50]],
  rightTriangle: [[-85, -75], [-85, 75], [90, 75]],
  rightIsosceles: [[-75, -75], [-75, 75], [75, 75]],
  obtuseTriangle: [[0, -25], [-110, 45], [110, 45]],
  rectangle: [[-100, -65], [-100, 65], [100, 65], [100, -65]],
  tallRectangle: [[-55, -90], [-55, 90], [55, 90], [55, -90]],
  square: [[-75, -75], [-75, 75], [75, 75], [75, -75]],
  rightTrapezoid: [[-85, -70], [-85, 70], [85, 70], [40, -70]],
  isoscelesTrapezoid: [[-52, -70], [-90, 70], [90, 70], [52, -70]],
  quadrilateral: [[-90, -48], [-40, 78], [93, 48], [32, -78]],
};

const draggableTriangleVertexOrder = {
  scalene: [1, 0, 2],
  obtuseTriangle: [1, 2, 0],
};

const coordinateAxesMarkup = '<g class="geometry-part axis-draggable" data-axis="x" data-offset="0"><path class="axis-hit" d="M-145 0H145"/><path class="axis shape-no-fill" d="M-145 0H145m-8-6 8 6-8 6"/><path class="mark shape-no-fill" d="M-120-5v10m40-10v10m40-10v10m80-10v10m40-10v10"/><text class="axis-label" x="150" y="4">x</text></g><g class="geometry-part axis-draggable" data-axis="y" data-offset="0"><path class="axis-hit" d="M0 125V-125"/><path class="axis shape-no-fill" d="M0 125V-125m-6 8 6-8 6 8"/><path class="mark shape-no-fill" d="M-5-85h10m-10 40h10m-10 80h10m-10 40h10m-10 40h10"/><text class="axis-label" x="5" y="-130">y</text></g>';
const extendedCurveAxesMarkup = '<g class="geometry-part axis-draggable" data-axis="x" data-offset="0"><path class="axis-hit" d="M-362.5 0H362.5"/><path class="axis shape-no-fill" d="M-362.5 0H362.5m-8-6 8 6-8 6"/><path class="mark shape-no-fill" d="M-300-5v10m100-10v10m100-10v10m200-10v10m100-10v10"/><text class="axis-label" x="367.5" y="4">x</text></g><g class="geometry-part axis-draggable" data-axis="y" data-offset="0"><path class="axis-hit" d="M0 312.5V-312.5"/><path class="axis shape-no-fill" d="M0 312.5V-312.5m-6 8 6-8 6 8"/><path class="mark shape-no-fill" d="M-5-212.5h10m-10 100h10m-10 200h10m-10 100h10m-10 100h10"/><text class="axis-label" x="5" y="-317.5">y</text></g>';
const coordinateOriginMarkup = '<g class="axis-origin"><circle class="solid-dot" cx="0" cy="0" r="4"/><text class="axis-label" x="8" y="16">O</text></g>';

let selected = null;
let selectedPart = null;
let nextId = 1;
let addOffset = 0;
let dragging = null;
let currentLineWidth = Number(lineWidthInput.value);
let lineToolActive = false;
let lineToolType = "segment";
let activeToolButton = null;
let lineFirstPoint = null;
let freeCurveToolActive = false;
let freeCurveToolButton = null;
let freeCurveDrawing = null;
let angleBisectorTarget = null;
let altitudeTarget = null;

function isParabola(type) {
  return type.startsWith("parabola");
}

function isHyperbola(type) {
  return type.startsWith("hyperbola");
}

function curveMarkup(type, opening, length) {
  if (isParabola(type)) {
    if (type === "parabolaUp") {
      return `<path class="shape-no-fill" d="M${-opening} ${length}Q0 ${-length} ${opening} ${length}"/>`;
    }
    if (type === "parabolaDown") {
      return `<path class="shape-no-fill" d="M${-opening} ${-length}Q0 ${length} ${opening} ${-length}"/>`;
    }
    if (type === "parabolaLeft") {
      return `<path class="shape-no-fill" d="M${length} ${-opening}Q${-length} 0 ${length} ${opening}"/>`;
    }
    return `<path class="shape-no-fill" d="M${-length} ${-opening}Q${length} 0 ${-length} ${opening}"/>`;
  }

  const focusDistance = 90;
  const transverseAxis = opening;
  const vertexDistance = Math.sqrt((focusDistance ** 2) - (transverseAxis ** 2));
  const maxParameter = 0.25 + (length / 100) * 0.85;
  const sampleCount = 64;
  const paths = [-1, 1].map((direction) => {
    const points = [];
    for (let index = 0; index <= sampleCount; index += 1) {
      const parameter = -maxParameter + ((2 * maxParameter * index) / sampleCount);
      const x = direction * vertexDistance * Math.cosh(parameter);
      const y = transverseAxis * Math.sinh(parameter);
      points.push(`${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`);
    }
    return `<path class="shape-no-fill" d="${points.join("")}"/>`;
  }).join("");
  return type === "hyperbolaVertical" ? `<g transform="rotate(90)">${paths}</g>` : paths;
}

function updateCurveControls() {
  const curveSelected = selected && (isParabola(selected.dataset.type) || isHyperbola(selected.dataset.type));
  curveControls.hidden = !curveSelected;
  if (!curveSelected) return;

  curveOpeningInput.value = selected.dataset.opening;
  curveOpeningValue.value = selected.dataset.opening;
  const parabolaSelected = isParabola(selected.dataset.type);
  curveOpeningInput.min = parabolaSelected ? "30" : "20";
  curveOpeningInput.max = parabolaSelected ? "160" : "80";
  curveOpeningLabel.textContent = parabolaSelected ? "开口宽窄" : "开口宽窄（焦点固定）";
  curveLengthLabel.textContent = parabolaSelected ? "抛物线延伸长度" : "双曲线延伸长度";
  curveLengthInput.value = selected.dataset.length;
  curveLengthValue.value = selected.dataset.length;
}

function updateStatus() {
  const items = layer.querySelectorAll(".geometry");
  emptyState.classList.toggle("hidden", items.length > 0);
  canvasCount.textContent = `${items.length} 个对象`;
  if (lineToolActive) {
    const toolName = lineToolType === "dashSegment" ? "虚线段工具" : "线段工具";
    selectionStatus.textContent = lineFirstPoint
      ? `${toolName}：已确定第一个点，请点击第二个点`
      : `${toolName}：请在画布点击第一个点`;
  } else if (freeCurveToolActive) {
    selectionStatus.textContent = "任意曲线工具：按住并拖动鼠标绘制，按 Esc 取消";
  } else if (angleBisectorTarget) {
    selectionStatus.textContent = `角平分线工具：请点击${angleBisectorTarget.dataset.name}的一个顶点，按 Esc 取消`;
  } else if (altitudeTarget) {
    selectionStatus.textContent = `垂线工具：请悬停并点击${altitudeTarget.dataset.name}的一个顶点，按 Esc 取消`;
  } else if (selected) {
    const partName = selectedPart?.dataset.axis === "x"
      ? "x 轴"
      : selectedPart?.dataset.axis === "y"
        ? "y 轴"
        : selectedPart?.dataset.part === "graph"
          ? selected.dataset.name
          : null;
    const hint = partName
      ? `${partName}已选中，拖动移动`
      : selected.dataset.type === "text" || selected.dataset.type === "vertexLabel"
        ? "拖动移动，可在上方编辑文字和字号"
        : selected.dataset.type === "coordinates"
          ? "拖动图形移动，拖动坐标轴调整位置"
          : draggableTriangleVertexOrder[selected.dataset.type]
            ? "拖动空心顶点调整形状，拖动其他位置移动"
          : "拖动移动，滚轮缩放";
    selectionStatus.textContent = `已选中：${selected.dataset.name} · ${hint}`;
  } else {
    selectionStatus.textContent = items.length > 0
      ? "点击图形以选中，拖动移动"
      : "选择一个图形开始创作";
  }
}

function selectShape(element, part = null) {
  if (selected) {
    selected.classList.remove("is-selected", "has-part-selection");
  }
  if (selectedPart) selectedPart.classList.remove("is-part-selected");
  selected = element;
  selectedPart = part;
  if (selected) selected.classList.add("is-selected");
  if (selected) selected.classList.toggle("has-part-selection", Boolean(selectedPart));
  if (selectedPart) selectedPart.classList.add("is-part-selected");
  updateDraggableTriangleVertexHandles();
  if (selected?.dataset.type === "text" || selected?.dataset.type === "vertexLabel") {
    textInput.value = selected.querySelector("text").textContent;
    textSizeInput.value = selected.dataset.fontSize;
    textSizeValue.value = selected.dataset.fontSize;
  } else if (selected) {
    const vertexLabel = getAnnotationsFor(selected).find((annotation) => annotation.dataset.type === "vertexLabel");
    if (vertexLabel) {
      textSizeInput.value = vertexLabel.dataset.fontSize;
      textSizeValue.value = vertexLabel.dataset.fontSize;
    }
  }
  updateVertexLabelButton();
  updateMidpointButton();
  updateAltitudeButton();
  updateAngleBisectorButton();
  updateCurveControls();
  updateStatus();
}

function getMidpointMarkersFor(shape) {
  return Array.from(layer.querySelectorAll(".geometry[data-midpoint-for]"))
    .filter((marker) => marker.dataset.midpointFor === shape.dataset.id);
}

function updateMidpointButton() {
  const supportsMidpoints = Boolean(selected && (
    vertexPositions[selected.dataset.type]
    || selected.dataset.type === "segment"
    || selected.dataset.type === "dashSegment"
    || selected.dataset.type === "numberline"
  ));
  const hasMarkers = supportsMidpoints && getMidpointMarkersFor(selected).length > 0;
  midpointButton.disabled = !supportsMidpoints;
  midpointButton.textContent = hasMarkers ? "取消中点标记" : "标记中点";
  midpointButton.setAttribute("aria-pressed", String(Boolean(hasMarkers)));
}

function updateAltitudeButton() {
  const supportsAltitudes = Boolean(selected && vertexPositions[selected.dataset.type]?.length === 3);
  altitudeButton.disabled = !supportsAltitudes && !altitudeTarget;
  altitudeButton.textContent = altitudeTarget ? "取消垂线" : "垂线模式";
  altitudeButton.classList.toggle("tool-active", Boolean(altitudeTarget));
  altitudeButton.setAttribute("aria-pressed", String(Boolean(altitudeTarget)));
}

function updateAngleBisectorButton() {
  const supportsAngleBisector = Boolean(selected && vertexPositions[selected.dataset.type]);
  angleBisectorButton.disabled = !supportsAngleBisector && !angleBisectorTarget;
  angleBisectorButton.textContent = angleBisectorTarget ? "取消角平分线" : "角平分线";
  angleBisectorButton.setAttribute("aria-pressed", String(Boolean(angleBisectorTarget)));
}

function updateVertexLabelButton() {
  const supportsVertices = Boolean(selected
    && (selected.dataset.type === "circle" || vertexPositions[selected.dataset.type]));
  const supportsIntersections = Boolean(selected && (
    selected.dataset.type === "coordinates"
    || selected.dataset.type === "segment"
    || selected.dataset.type === "dashSegment"
    || selected.dataset.withAxes === "true"
  ));
  const supportsAnnotations = supportsVertices || supportsIntersections;
  if (!supportsAnnotations) {
    vertexLabelButton.disabled = true;
    vertexLabelButton.textContent = "标注顶点";
    vertexLabelButton.setAttribute("aria-pressed", "false");
    return;
  }
  const hasAnnotations = supportsAnnotations && getAnnotationsFor(selected).length > 0;
  vertexLabelButton.disabled = false;
  vertexLabelButton.textContent = hasAnnotations
    ? "取消标注"
    : supportsVertices && supportsIntersections
      ? "标注顶点/交点"
      : supportsVertices
        ? "标注顶点"
        : "标记交点";
  vertexLabelButton.setAttribute("aria-pressed", String(Boolean(hasAnnotations)));
}

function getAnnotationsFor(shape) {
  return Array.from(layer.querySelectorAll(".geometry[data-annotation-for]"))
    .filter((annotation) => annotation.dataset.annotationFor === shape.dataset.id);
}

function pointToCanvas(element, x, y) {
  const point = canvas.createSVGPoint();
  point.x = x;
  point.y = y;
  return point
    .matrixTransform(element.getScreenCTM())
    .matrixTransform(canvas.getScreenCTM().inverse());
}

function addAnnotation(shape, name, x, y, content = "") {
  const annotation = createGeometryElement(
    "vertexLabel",
    name,
    '<text class="vertex-label" text-anchor="middle" dominant-baseline="middle"></text>',
    x,
    y,
  );
  annotation.dataset.annotationFor = shape.dataset.id;
  annotation.dataset.fontSize = textSizeInput.value;
  annotation.style.fontSize = `${textSizeInput.value}px`;
  annotation.querySelector("text").textContent = content;
  layer.append(annotation);
  return annotation;
}

function segmentEndpoints(element) {
  const path = element.querySelector("path");
  const values = path?.getAttribute("d").match(/-?\d+(?:\.\d+)?/g)?.map(Number);
  if (!values || values.length < 4) return null;
  return [
    pointToCanvas(element, values[0], values[1]),
    pointToCanvas(element, values[2], values[3]),
  ];
}

function segmentIntersection(first, second) {
  const [a, b] = first;
  const [c, d] = second;
  const ab = { x: b.x - a.x, y: b.y - a.y };
  const cd = { x: d.x - c.x, y: d.y - c.y };
  const cross = (left, right) => (left.x * right.y) - (left.y * right.x);
  const denominator = cross(ab, cd);
  if (Math.abs(denominator) < 1e-8) return null;
  const ac = { x: c.x - a.x, y: c.y - a.y };
  const firstRatio = cross(ac, cd) / denominator;
  const secondRatio = cross(ac, ab) / denominator;
  if (firstRatio < 0 || firstRatio > 1 || secondRatio < 0 || secondRatio > 1) return null;
  return {
    x: a.x + (firstRatio * ab.x),
    y: a.y + (firstRatio * ab.y),
  };
}

function polygonCanvasPoints(shape) {
  const vertices = getVertexPositions(shape);
  if (!vertices) return null;
  const target = shape.querySelector(".graph-part") || shape;
  return vertices.map(([x, y]) => pointToCanvas(target, x, y));
}

function getVertexPositions(shape) {
  if (!shape) return null;
  return shape.dataset.vertices
    ? JSON.parse(shape.dataset.vertices)
    : vertexPositions[shape.dataset.type] || null;
}

function updateDraggableTriangle(shape, vertices) {
  const vertexOrder = draggableTriangleVertexOrder[shape.dataset.type];
  if (!vertexOrder) return;
  const primitive = shape.querySelector("polygon, path");
  if (!primitive) return;
  const orderedVertices = vertexOrder.map((index) => vertices[index]);
  if (primitive.tagName.toLowerCase() === "polygon") {
    primitive.setAttribute("points", orderedVertices.map(([x, y]) => `${x},${y}`).join(" "));
  } else {
    const [first, ...remaining] = orderedVertices;
    const path = `M${first[0]} ${first[1]}${remaining.map(([x, y]) => `L${x} ${y}`).join("")}Z`;
    primitive.setAttribute("d", path);
  }
  shape.dataset.vertices = JSON.stringify(vertices);
}

function shapeEdgeMidpoints(shape) {
  const vertices = polygonCanvasPoints(shape);
  if (vertices) {
    return vertices.map((vertex, index) => {
      const next = vertices[(index + 1) % vertices.length];
      return { x: (vertex.x + next.x) / 2, y: (vertex.y + next.y) / 2 };
    });
  }
  if (shape.dataset.type === "segment" || shape.dataset.type === "dashSegment") {
    const endpoints = segmentEndpoints(shape);
    if (!endpoints) return [];
    return [{ x: (endpoints[0].x + endpoints[1].x) / 2, y: (endpoints[0].y + endpoints[1].y) / 2 }];
  }
  if (shape.dataset.type === "numberline") {
    return [pointToCanvas(shape, 0, 0)];
  }
  return [];
}

function crossProduct(first, second) {
  return (first.x * second.y) - (first.y * second.x);
}

function angleBisectorEndpoint(vertices, vertexIndex) {
  const vertex = vertices[vertexIndex];
  const previous = vertices[(vertexIndex - 1 + vertices.length) % vertices.length];
  const next = vertices[(vertexIndex + 1) % vertices.length];
  const unitVector = (point) => {
    const vector = { x: point.x - vertex.x, y: point.y - vertex.y };
    const length = Math.hypot(vector.x, vector.y);
    return length > 0 ? { x: vector.x / length, y: vector.y / length } : null;
  };
  const previousDirection = unitVector(previous);
  const nextDirection = unitVector(next);
  if (!previousDirection || !nextDirection) return null;

  const direction = {
    x: previousDirection.x + nextDirection.x,
    y: previousDirection.y + nextDirection.y,
  };
  const directionLength = Math.hypot(direction.x, direction.y);
  if (directionLength < 1e-8) return null;
  direction.x /= directionLength;
  direction.y /= directionLength;

  let closestDistance = Infinity;
  let endpoint = null;
  for (let index = 0; index < vertices.length; index += 1) {
    const edgeStart = vertices[index];
    const edgeEnd = vertices[(index + 1) % vertices.length];
    const edge = { x: edgeEnd.x - edgeStart.x, y: edgeEnd.y - edgeStart.y };
    const denominator = crossProduct(direction, edge);
    if (Math.abs(denominator) < 1e-8) continue;

    const offset = { x: edgeStart.x - vertex.x, y: edgeStart.y - vertex.y };
    const distance = crossProduct(offset, edge) / denominator;
    const edgeRatio = crossProduct(offset, direction) / denominator;
    if (distance <= 1e-6 || edgeRatio < -1e-8 || edgeRatio > 1 + 1e-8) continue;
    if (distance < closestDistance) {
      closestDistance = distance;
      endpoint = {
        x: vertex.x + (direction.x * distance),
        y: vertex.y + (direction.y * distance),
      };
    }
  }
  return endpoint;
}

function projectPointToLine(point, first, second) {
  const edge = { x: second.x - first.x, y: second.y - first.y };
  const lengthSquared = (edge.x ** 2) + (edge.y ** 2);
  if (lengthSquared < 1e-8) return null;
  const offset = { x: point.x - first.x, y: point.y - first.y };
  const ratio = ((offset.x * edge.x) + (offset.y * edge.y)) / lengthSquared;
  return {
    x: first.x + (edge.x * ratio),
    y: first.y + (edge.y * ratio),
  };
}

function altitudeEndpoint(vertices, vertexIndex) {
  const firstEdge = { x: vertices[1].x - vertices[0].x, y: vertices[1].y - vertices[0].y };
  const secondEdge = { x: vertices[2].x - vertices[0].x, y: vertices[2].y - vertices[0].y };
  if (Math.abs(crossProduct(firstEdge, secondEdge)) < 1e-8) return null;

  const vertex = vertices[vertexIndex];
  const sideStart = vertices[(vertexIndex + 1) % 3];
  const sideEnd = vertices[(vertexIndex + 2) % 3];
  return projectPointToLine(vertex, sideStart, sideEnd);
}

function vertexHitRadius() {
  const transform = canvas.getScreenCTM();
  const scale = Math.hypot(transform.a, transform.b);
  return scale > 0 ? 18 / scale : 18;
}

function nearestPolygonVertex(point, vertices) {
  const hitRadius = vertexHitRadius();
  let closestIndex = -1;
  let closestDistance = hitRadius;
  vertices.forEach((vertex, index) => {
    const distance = Math.hypot(point.x - vertex.x, point.y - vertex.y);
    if (distance <= closestDistance) {
      closestDistance = distance;
      closestIndex = index;
    }
  });
  return closestIndex;
}

function updateDraggableTriangleVertexHandles() {
  previewLayer.replaceChildren();
  if (!selected || !draggableTriangleVertexOrder[selected.dataset.type] || angleBisectorTarget || altitudeTarget || lineToolActive) return;
  const vertices = polygonCanvasPoints(selected);
  if (!vertices) return;

  const handles = document.createElementNS("http://www.w3.org/2000/svg", "g");
  handles.setAttribute("class", "triangle-vertex-handles");
  const radius = vertexHitRadius() * 0.38;
  vertices.forEach((vertex) => {
    const handle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    handle.setAttribute("cx", String(vertex.x));
    handle.setAttribute("cy", String(vertex.y));
    handle.setAttribute("r", String(radius));
    handles.append(handle);
  });
  previewLayer.append(handles);
}

function updateAngleBisectorPreview(point = null) {
  if (!angleBisectorTarget) return;
  const vertices = polygonCanvasPoints(angleBisectorTarget);
  if (!vertices) return;
  previewLayer.replaceChildren();

  const hoveredIndex = point ? nearestPolygonVertex(point, vertices) : -1;
  const preview = document.createElementNS("http://www.w3.org/2000/svg", "g");
  preview.setAttribute("class", "line-preview angle-bisector-preview");
  const markerRadius = vertexHitRadius() * 0.45;
  vertices.forEach((vertex, index) => {
    const marker = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    marker.setAttribute("class", index === hoveredIndex ? "angle-vertex-target is-hovered" : "angle-vertex-target");
    marker.setAttribute("cx", String(vertex.x));
    marker.setAttribute("cy", String(vertex.y));
    marker.setAttribute("r", String(markerRadius));
    preview.append(marker);
  });

  if (hoveredIndex >= 0) {
    const endpoint = angleBisectorEndpoint(vertices, hoveredIndex);
    if (endpoint) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("class", "angle-bisector-line");
      line.setAttribute(
        "d",
        `M${vertices[hoveredIndex].x} ${vertices[hoveredIndex].y}L${endpoint.x} ${endpoint.y}`,
      );
      preview.append(line);
    }
  }
  previewLayer.append(preview);
}

function cancelAngleBisectorTool() {
  if (!angleBisectorTarget) return;
  angleBisectorTarget = null;
  angleBisectorButton.classList.remove("tool-active");
  canvas.classList.remove("angle-bisector-mode");
  previewLayer.replaceChildren();
  updateDraggableTriangleVertexHandles();
  updateAngleBisectorButton();
  updateStatus();
}

function toggleAngleBisectorTool() {
  if (angleBisectorTarget) {
    cancelAngleBisectorTool();
    return;
  }
  if (!selected || !vertexPositions[selected.dataset.type]) return;

  cancelAltitudeTool();
  cancelLineTool();
  angleBisectorTarget = selected;
  angleBisectorButton.classList.add("tool-active");
  canvas.classList.add("angle-bisector-mode");
  updateAngleBisectorButton();
  updateAngleBisectorPreview();
  updateStatus();
}

function updateAltitudePreview(point = null) {
  if (!altitudeTarget) return;
  const vertices = polygonCanvasPoints(altitudeTarget);
  if (!vertices || vertices.length !== 3) return;
  previewLayer.replaceChildren();

  const hoveredIndex = point ? nearestPolygonVertex(point, vertices) : -1;
  const preview = document.createElementNS("http://www.w3.org/2000/svg", "g");
  preview.setAttribute("class", "line-preview altitude-preview");
  const markerRadius = vertexHitRadius() * 0.45;
  vertices.forEach((vertex, index) => {
    const marker = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    marker.setAttribute("class", index === hoveredIndex ? "altitude-vertex-target is-hovered" : "altitude-vertex-target");
    marker.setAttribute("cx", String(vertex.x));
    marker.setAttribute("cy", String(vertex.y));
    marker.setAttribute("r", String(markerRadius));
    preview.append(marker);
  });

  if (hoveredIndex >= 0) {
    const endpoint = altitudeEndpoint(vertices, hoveredIndex);
    if (endpoint) {
      const line = document.createElementNS("http://www.w3.org/2000/svg", "path");
      line.setAttribute("class", "altitude-perpendicular-line");
      line.setAttribute(
        "d",
        `M${vertices[hoveredIndex].x} ${vertices[hoveredIndex].y}L${endpoint.x} ${endpoint.y}`,
      );
      preview.append(line);
    }
  }
  previewLayer.append(preview);
}

function cancelAltitudeTool() {
  if (!altitudeTarget) return;
  altitudeTarget = null;
  altitudeButton.classList.remove("tool-active");
  canvas.classList.remove("altitude-mode");
  previewLayer.replaceChildren();
  updateDraggableTriangleVertexHandles();
  updateAltitudeButton();
  updateStatus();
}

function toggleAltitudeTool() {
  if (altitudeTarget) {
    cancelAltitudeTool();
    return;
  }
  if (!selected || vertexPositions[selected.dataset.type]?.length !== 3) return;

  cancelAngleBisectorTool();
  cancelLineTool();
  altitudeTarget = selected;
  canvas.classList.add("altitude-mode");
  updateAltitudeButton();
  updateAltitudePreview();
  updateStatus();
}

function toggleMidpointMarkers() {
  if (!selected) return;
  const shape = selected;
  const existingMarkers = getMidpointMarkersFor(shape);
  if (existingMarkers.length > 0) {
    existingMarkers.forEach((marker) => marker.remove());
    updateMidpointButton();
    updateStatus();
    return;
  }

  shapeEdgeMidpoints(shape).forEach((point) => {
    const marker = createGeometryElement(
      "midpointMarker",
      "边中点",
      '<circle class="solid-dot midpoint-marker" cx="0" cy="0" r="4"/>',
      point.x,
      point.y,
    );
    marker.dataset.midpointFor = shape.dataset.id;
    layer.append(marker);
  });
  updateMidpointButton();
  updateStatus();
}

function canvasSegments() {
  return Array.from(layer.querySelectorAll('.geometry[data-type="segment"], .geometry[data-type="dashSegment"]'))
    .map((element) => ({ element, points: segmentEndpoints(element) }))
    .filter(({ points }) => points);
}

function isPointOnSegment(point, [first, second]) {
  const vector = { x: second.x - first.x, y: second.y - first.y };
  const offset = { x: point.x - first.x, y: point.y - first.y };
  const lengthSquared = (vector.x ** 2) + (vector.y ** 2);
  if (lengthSquared === 0) return Math.hypot(offset.x, offset.y) < 0.5;
  const ratio = ((offset.x * vector.x) + (offset.y * vector.y)) / lengthSquared;
  const distance = Math.abs((vector.x * offset.y) - (vector.y * offset.x)) / Math.sqrt(lengthSquared);
  return distance < 0.5 && ratio >= 0 && ratio <= 1;
}

function isPointInPolygon(point, vertices) {
  let inside = false;
  for (let index = 0, previous = vertices.length - 1; index < vertices.length; previous = index, index += 1) {
    const edge = [vertices[previous], vertices[index]];
    if (isPointOnSegment(point, edge)) return true;
    const [first, second] = edge;
    if ((first.y > point.y) !== (second.y > point.y)) {
      const crossingX = ((second.x - first.x) * (point.y - first.y)) / (second.y - first.y) + first.x;
      if (point.x < crossingX) inside = !inside;
    }
  }
  return inside;
}

function collectIntersections(shape) {
  const intersections = [];
  const excludedVertices = [];
  const addPoint = (point) => {
    if (!point || excludedVertices.some((vertex) => Math.hypot(vertex.x - point.x, vertex.y - point.y) < 1)) return;
    if (!intersections.some((existing) => Math.hypot(existing.x - point.x, existing.y - point.y) < 1)) {
      intersections.push(point);
    }
  };
  const vertices = polygonCanvasPoints(shape);
  if (vertices) {
    excludedVertices.push(...vertices);
    const edges = vertices.map((vertex, index) => [vertex, vertices[(index + 1) % vertices.length]]);
    const lines = canvasSegments();
    lines.forEach(({ points }) => {
      edges.forEach((edge) => addPoint(segmentIntersection(points, edge)));
    });
    for (let first = 0; first < lines.length; first += 1) {
      for (let second = first + 1; second < lines.length; second += 1) {
        const intersection = segmentIntersection(lines[first].points, lines[second].points);
        if (intersection && isPointInPolygon(intersection, vertices)) addPoint(intersection);
      }
    }
  } else if (shape.dataset.type === "segment" || shape.dataset.type === "dashSegment") {
    const selectedSegment = segmentEndpoints(shape);
    if (!selectedSegment) return intersections;
    const polygons = Array.from(layer.querySelectorAll(".geometry"))
      .map((polygon) => ({ polygon, vertices: polygonCanvasPoints(polygon) }))
      .filter(({ vertices }) => vertices);
    polygons.forEach(({ vertices }) => excludedVertices.push(...vertices));
    canvasSegments().forEach(({ element, points }) => {
      if (element !== shape) addPoint(segmentIntersection(selectedSegment, points));
    });
    polygons.forEach(({ vertices: polygonVertices }) => {
      polygonVertices.forEach((vertex, index) => {
        const edge = [vertex, polygonVertices[(index + 1) % polygonVertices.length]];
        addPoint(segmentIntersection(selectedSegment, edge));
      });
    });
  }
  return intersections;
}

function axisIntersectionPoint(shape) {
  let axisX = 0;
  let axisY = 0;
  if (shape.dataset.type === "coordinates") {
    axisX = Number(shape.dataset.axisX || 0);
    axisY = Number(shape.dataset.axisY || 0);
  } else {
    axisX = Number(shape.querySelector('[data-axis="y"]')?.dataset.offset || 0);
    axisY = Number(shape.querySelector('[data-axis="x"]')?.dataset.offset || 0);
  }
  return pointToCanvas(shape, axisX, axisY);
}

function toggleVertexLabels() {
  if (!selected) return;
  const shape = selected;
  const existingAnnotations = getAnnotationsFor(shape);
  if (existingAnnotations.length > 0) {
    existingAnnotations.forEach((annotation) => annotation.remove());
    updateVertexLabelButton();
    return;
  }

  const vertices = getVertexPositions(shape);
  if (shape.dataset.type === "circle") {
    const target = shape.querySelector(".graph-part") || shape;
    const center = pointToCanvas(target, 0, 0);
    addAnnotation(shape, "顶点 O", center.x, center.y, "O");
  } else if (vertices) {
    const target = shape.querySelector(".graph-part") || shape;
    const center = vertices.reduce(
      (sum, [x, y]) => [sum[0] + x / vertices.length, sum[1] + y / vertices.length],
      [0, 0],
    );
    vertices.forEach(([x, y], index) => {
      const length = Math.hypot(x - center[0], y - center[1]) || 1;
      const labelX = x + ((x - center[0]) / length) * 16;
      const labelY = y + ((y - center[1]) / length) * 16;
      const labelPoint = pointToCanvas(target, labelX, labelY);
      const name = String.fromCharCode(65 + index);
      addAnnotation(shape, `顶点 ${name}`, labelPoint.x, labelPoint.y, name);
    });
  }

  const intersections = collectIntersections(shape);
  if (shape.dataset.withAxes === "true" || shape.dataset.type === "coordinates") {
    intersections.push(axisIntersectionPoint(shape));
  }
  const polygonVertices = polygonCanvasPoints(shape) || [];
  let intersectionLabelCode = 65 + Math.max(vertices?.length || 0, shape.dataset.type === "circle" ? 1 : 0);
  intersections.forEach((point, index) => {
    if (polygonVertices.some((vertex) => Math.hypot(vertex.x - point.x, vertex.y - point.y) < 1)) return;
    if (intersections.slice(0, index).some((existing) => Math.hypot(existing.x - point.x, existing.y - point.y) < 1)) return;
    const name = String.fromCharCode(intersectionLabelCode++);
    addAnnotation(shape, `交点 ${name}`, point.x + 14, point.y - 14, name);
  });
  updateVertexLabelButton();
  updateStatus();
}

function geometryMarkup(markup, withAxes, withExtendedAxes = false) {
  return withAxes
    ? `<g class="geometry-part graph-part" data-part="graph" data-x="0" data-y="0">${markup}</g>${withExtendedAxes ? extendedCurveAxesMarkup : coordinateAxesMarkup}${coordinateOriginMarkup}`
    : markup;
}

function createGeometryElement(type, name, markup, x, y, withAxes = false) {
  const opening = isHyperbola(type) ? 64 : 100;
  const length = 200;
  if (isParabola(type) || isHyperbola(type)) markup = curveMarkup(type, opening, length);
  markup = geometryMarkup(markup, withAxes, isParabola(type) || isHyperbola(type));
  const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
  group.setAttribute("class", "geometry");
  group.dataset.id = String(nextId++);
  group.dataset.name = name;
  group.dataset.type = type;
  if (draggableTriangleVertexOrder[type]) group.dataset.vertices = JSON.stringify(vertexPositions[type]);
  group.dataset.x = String(x);
  group.dataset.y = String(y);
  group.dataset.scale = "1";
  group.dataset.withAxes = String(withAxes);
  if (isParabola(type) || isHyperbola(type)) {
    group.dataset.opening = String(opening);
    group.dataset.length = String(length);
  }
  group.style.setProperty("--line-width", String(currentLineWidth));
  group.setAttribute("transform", `translate(${x} ${y})`);
  group.innerHTML = markup;
  return group;
}

function createGeometry(type, name, markup, x, y, withAxes = false) {
  const group = createGeometryElement(type, name, markup, x, y, withAxes);
  layer.append(group);
  selectShape(group);
  return group;
}

function addShape(type, withAxes = false) {
  const definition = shapes[type];
  if (!definition) return;
  const bounds = canvas.viewBox.baseVal;
  const x = bounds.width * (0.36 + ((addOffset % 4) * 0.095));
  const y = bounds.height * (0.37 + ((addOffset % 3) * 0.11));
  addOffset += 1;
  createGeometry(type, definition.name, definition.markup, x, y, withAxes);
  if (type === "circle") {
    createGeometry("point", "圆心", '<circle class="solid-dot" cx="0" cy="0" r="5"/>', x, y);
  }
}

function addText() {
  const content = textInput.value;
  if (!content.trim()) {
    textInput.focus();
    return;
  }

  const fontSize = textSizeInput.value;
  const bounds = canvas.viewBox.baseVal;
  const x = bounds.width * (0.36 + ((addOffset % 4) * 0.095));
  const y = bounds.height * (0.37 + ((addOffset % 3) * 0.11));
  addOffset += 1;
  const text = createGeometry(
    "text",
    "文字",
    '<text text-anchor="middle" dominant-baseline="middle"></text>',
    x,
    y,
  );
  text.dataset.fontSize = fontSize;
  text.style.fontSize = `${fontSize}px`;
  textSizeInput.value = fontSize;
  textSizeValue.value = fontSize;
  text.querySelector("text").textContent = content;
  textInput.value = content;
}

function normalizeTextInput() {
  const value = textInput.value;
  const cursor = textInput.selectionStart;
  const normalized = value.replace(/\^o/gi, "°");
  if (normalized !== value) {
    const normalizedBeforeCursor = value.slice(0, cursor).replace(/\^o/gi, "°");
    textInput.value = normalized;
    textInput.setSelectionRange(normalizedBeforeCursor.length, normalizedBeforeCursor.length);
  }
  if (selected?.dataset.type === "text" || selected?.dataset.type === "vertexLabel") {
    selected.querySelector("text").textContent = textInput.value;
  }
}

function serializeSvgNode(node) {
  if (node.nodeType === Node.TEXT_NODE) return { text: node.nodeValue };
  if (node.nodeType !== Node.ELEMENT_NODE || node.namespaceURI !== svgNamespace) {
    throw new Error("画布中包含无法保存的内容");
  }

  const attributes = Array.from(node.attributes)
    .filter((attribute) => attribute.name !== "style")
    .map((attribute) => {
      if (attribute.name !== "class") return [attribute.name, attribute.value];
      const classes = attribute.value
        .split(/\s+/)
        .filter((className) => className && !transientSvgClasses.has(className));
      if (classes.some((className) => !allowedSvgClasses.has(className))) {
        throw new Error("画布中包含无法保存的样式");
      }
      return ["class", classes.join(" ")];
    });

  const styles = Array.from(node.style, (property) => [
    property,
    node.style.getPropertyValue(property),
  ]);
  if (styles.some(([property]) => !allowedSvgStyles.has(property))) {
    throw new Error("画布中包含无法保存的样式");
  }

  return {
    tag: node.localName,
    attributes,
    styles,
    children: Array.from(node.childNodes, serializeSvgNode),
  };
}

function restoreSvgNode(data, context, depth = 0) {
  if (!data || typeof data !== "object" || Array.isArray(data) || depth > 32) {
    throw new Error("JSON 文件中的图形结构无效");
  }
  if (Object.hasOwn(data, "text")) {
    if (Object.keys(data).length !== 1 || typeof data.text !== "string") {
      throw new Error("JSON 文件中的文字节点无效");
    }
    return document.createTextNode(data.text);
  }

  const expectedKeys = ["tag", "attributes", "styles", "children"];
  if (Object.keys(data).length !== expectedKeys.length
    || expectedKeys.some((key) => !Object.hasOwn(data, key))
    || !allowedSvgTags.has(data.tag)
    || !Array.isArray(data.attributes)
    || !Array.isArray(data.styles)
    || !Array.isArray(data.children)) {
    throw new Error("JSON 文件中的图形结构无效");
  }

  context.nodeCount += 1;
  const element = document.createElementNS(svgNamespace, data.tag);
  const seenAttributes = new Set();
  data.attributes.forEach((attribute) => {
    if (!Array.isArray(attribute) || attribute.length !== 2
      || typeof attribute[0] !== "string" || typeof attribute[1] !== "string") {
      throw new Error("JSON 文件中的图形属性无效");
    }
    const [name, value] = attribute;
    if (seenAttributes.has(name)
      || (!allowedSvgAttributes.has(name) && !allowedDataAttributes.has(name))) {
      throw new Error("JSON 文件包含不支持的图形属性");
    }
    seenAttributes.add(name);
    if (name === "class") {
      const classes = value.split(/\s+/).filter(Boolean);
      if (classes.some((className) => !allowedSvgClasses.has(className))) {
        throw new Error("JSON 文件包含不支持的图形样式");
      }
    }
    element.setAttribute(name, value);
  });

  const seenStyles = new Set();
  data.styles.forEach((style) => {
    if (!Array.isArray(style) || style.length !== 2
      || typeof style[0] !== "string" || typeof style[1] !== "string") {
      throw new Error("JSON 文件中的图形样式无效");
    }
    const [property, value] = style;
    if (seenStyles.has(property) || !allowedSvgStyles.has(property)) {
      throw new Error("JSON 文件包含不支持的图形样式");
    }
    seenStyles.add(property);
    if (property === "--line-width" && !/^[1-8]$/.test(value)) {
      throw new Error("JSON 文件中的线条粗细无效");
    }
    if (property === "font-size") {
      const size = Number(value.replace(/px$/, ""));
      if (!value.endsWith("px") || !Number.isFinite(size) || size < 12 || size > 48) {
        throw new Error("JSON 文件中的字号无效");
      }
    }
    element.style.setProperty(property, value);
  });

  data.children.forEach((child) => {
    element.append(restoreSvgNode(child, context, depth + 1));
  });
  return element;
}

function restoreCanvasDocument(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)
    || data.format !== canvasFileFormat || data.version !== canvasFileVersion
    || !Array.isArray(data.items)
    || !Number.isInteger(data.lineWidth) || data.lineWidth < 1 || data.lineWidth > 8
    || !Number.isInteger(data.addOffset) || data.addOffset < 0) {
    throw new Error("文件格式或版本不受支持");
  }

  const fragment = document.createDocumentFragment();
  const ids = new Set();
  let maxId = 0;
  const context = { nodeCount: 0 };
  data.items.forEach((item) => {
    const element = restoreSvgNode(item, context);
    if (element.localName !== "g" || element.getAttribute("class") !== "geometry") {
      throw new Error("JSON 文件包含无效的画布对象");
    }

    const id = Number(element.dataset.id);
    const type = element.dataset.type;
    if (!Number.isSafeInteger(id) || id < 1 || ids.has(id) || !allowedGeometryTypes.has(type)) {
      throw new Error("JSON 文件包含无效或重复的画布对象");
    }
    ids.add(id);
    maxId = Math.max(maxId, id);

    for (const key of ["x", "y", "scale"]) {
      if (!Number.isFinite(Number(element.dataset[key]))) {
        throw new Error("JSON 文件包含无效的图形位置或缩放值");
      }
    }
    const scale = Number(element.dataset.scale);
    if (scale < 0.35 || scale > 3) {
      throw new Error("JSON 文件中的图形缩放值超出范围");
    }
    if (element.dataset.vertices) {
      let vertices;
      try {
        vertices = JSON.parse(element.dataset.vertices);
      } catch {
        throw new Error("JSON 文件中的顶点数据无效");
      }
      if (!Array.isArray(vertices) || vertices.length !== 3
        || vertices.some((vertex) => !Array.isArray(vertex)
          || vertex.length !== 2
          || vertex.some((coordinate) => !Number.isFinite(coordinate)))) {
        throw new Error("JSON 文件中的顶点数据无效");
      }
    }
    if (isParabola(type) || isHyperbola(type)) {
      const opening = Number(element.dataset.opening);
      const length = Number(element.dataset.length);
      const minOpening = isParabola(type) ? 30 : 20;
      const maxOpening = isParabola(type) ? 160 : 80;
      if (!Number.isFinite(opening) || opening < minOpening || opening > maxOpening
        || !Number.isFinite(length) || length < 50 || length > 320) {
        throw new Error("JSON 文件中的曲线参数无效");
      }
    }
    fragment.append(element);
  });

  return {
    fragment,
    lineWidth: data.lineWidth,
    addOffset: data.addOffset,
    nextId: maxId + 1,
  };
}

function saveCanvasToFile() {
  try {
    const data = {
      format: canvasFileFormat,
      version: canvasFileVersion,
      lineWidth: currentLineWidth,
      addOffset,
      items: Array.from(layer.children, serializeSvgNode),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `math-sketch-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    selectionStatus.textContent = "画布已保存为 JSON 文件";
  } catch (error) {
    window.alert(`保存画布失败：${error.message}`);
  }
}

function createExportSvg() {
  const exportedCanvas = canvas.cloneNode(true);
  exportedCanvas.removeAttribute("id");
  exportedCanvas.setAttribute("xmlns", svgNamespace);
  exportedCanvas.setAttribute("width", "2400");
  exportedCanvas.setAttribute("height", "1360");
  exportedCanvas.querySelector("#preview-layer")?.remove();
  exportedCanvas.querySelectorAll(".is-selected, .has-part-selection, .is-part-selected").forEach((element) => {
    element.classList.remove("is-selected", "has-part-selection", "is-part-selected");
  });

  const style = document.createElementNS(svgNamespace, "style");
  style.textContent = `
    .geometry > * { stroke: #34445a; stroke-width: var(--line-width, 3); stroke-linecap: round; stroke-linejoin: round; }
    .geometry .shape-fill { fill: rgba(99, 142, 223, .09); }
    .geometry .shape-no-fill { fill: none; }
    .geometry .dashed-line { stroke-dasharray: 9 7; }
    .geometry text { stroke: none; fill: #62758d; font: 16px "DM Sans", "Noto Sans SC", sans-serif; }
    .geometry[data-type="text"] text, .geometry[data-type="vertexLabel"] text { font: inherit; }
    .geometry .solid-dot { fill: #34445a; }
    .geometry .axis { stroke: #536782; }
    .geometry .axis-label { font-size: 12px; }
    .geometry .mark { stroke: #536782; }
    .geometry .midpoint-marker { fill: none; stroke: #34445a; }
    .geometry .vertex-label { font-weight: 600; }
  `;
  exportedCanvas.insertBefore(style, exportedCanvas.firstChild);
  return exportedCanvas;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function exportCanvasAsPng() {
  try {
    const svgBlob = new Blob([createExportSvg().outerHTML], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    try {
      const image = new Image();
      image.src = svgUrl;
      await image.decode();

      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = 2400;
      exportCanvas.height = 1360;
      const context = exportCanvas.getContext("2d");
      if (!context) throw new Error("无法创建图像绘制上下文");
      context.drawImage(image, 0, 0, exportCanvas.width, exportCanvas.height);
      const pngBlob = await new Promise((resolve, reject) => {
        exportCanvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("无法生成 PNG 图像"));
        }, "image/png");
      });
      downloadBlob(pngBlob, `math-sketch-${new Date().toISOString().slice(0, 10)}.png`);
      selectionStatus.textContent = "画布已导出为 PNG 文件";
    } finally {
      URL.revokeObjectURL(svgUrl);
    }
  } catch (error) {
    window.alert(`导出 PNG 失败：${error.message}`);
  }
}

function exportCanvasAsPdf() {
  const selectedElements = Array.from(
    layer.querySelectorAll(".is-selected, .has-part-selection, .is-part-selected"),
    (element) => ({
      element,
      classes: ["is-selected", "has-part-selection", "is-part-selected"]
        .filter((className) => element.classList.contains(className)),
    }),
  );
  selectedElements.forEach(({ element }) => {
    element.classList.remove("is-selected", "has-part-selection", "is-part-selected");
  });
  document.body.classList.add("printing-canvas");

  window.addEventListener("afterprint", () => {
    document.body.classList.remove("printing-canvas");
    selectedElements.forEach(({ element, classes }) => element.classList.add(...classes));
  }, { once: true });
  window.print();
}

async function openCanvasFile(file) {
  const data = JSON.parse(await file.text());
  const restored = restoreCanvasDocument(data);
  if (layer.children.length > 0
    && !window.confirm("打开 JSON 文件会替换当前画布，是否继续？")) {
    return;
  }

  cancelAngleBisectorTool();
  cancelAltitudeTool();
  cancelFreeCurveTool();
  cancelLineTool();
  layer.replaceChildren(restored.fragment);
  currentLineWidth = restored.lineWidth;
  lineWidthInput.value = String(currentLineWidth);
  lineWidthValue.value = String(currentLineWidth);
  addOffset = restored.addOffset;
  nextId = restored.nextId;
  selectShape(null);
  selectionStatus.textContent = "画布已从 JSON 文件恢复";
}

function updateSelectedFontSize() {
  textSizeValue.value = textSizeInput.value;
  if (!selected) return;
  if (selected.dataset.type === "text" || selected.dataset.type === "vertexLabel") {
    selected.dataset.fontSize = textSizeInput.value;
    selected.style.fontSize = `${textSizeInput.value}px`;
    return;
  }
  getAnnotationsFor(selected)
    .filter((annotation) => annotation.dataset.type === "vertexLabel")
    .forEach((label) => {
      label.dataset.fontSize = textSizeInput.value;
      label.style.fontSize = `${textSizeInput.value}px`;
    });
}

function setScale(element, scale) {
  const clampedScale = Math.min(3, Math.max(0.35, scale));
  element.dataset.scale = String(clampedScale);
  element.setAttribute("transform", `translate(${element.dataset.x} ${element.dataset.y}) scale(${clampedScale})`);
  if (selected === element && draggableTriangleVertexOrder[element.dataset.type]) {
    updateDraggableTriangleVertexHandles();
  }
}

function pointInCanvas(event) {
  const point = canvas.createSVGPoint();
  point.x = event.clientX;
  point.y = event.clientY;
  return point.matrixTransform(canvas.getScreenCTM().inverse());
}

function pointInShape(element, point) {
  const scale = Number(element.dataset.scale);
  return {
    x: (point.x - Number(element.dataset.x)) / scale,
    y: (point.y - Number(element.dataset.y)) / scale,
  };
}

function axisPosition(element, axis, axisElement) {
  if (element.dataset.type === "coordinates") {
    return Number(axis === "x" ? element.dataset.axisY || 0 : element.dataset.axisX || 0);
  }
  return Number(axisElement.dataset.offset || 0);
}

function setAxisPosition(element, axis, value, axisElement = element.querySelector(`[data-axis="${axis}"]`)) {
  const offset = Math.max(-85, Math.min(85, value));
  axisElement.dataset.offset = String(offset);
  if (element.dataset.type === "coordinates") {
    if (axis === "x") {
      element.dataset.axisY = String(offset);
    } else {
      element.dataset.axisX = String(offset);
    }
  }
  if (axis === "x") {
    axisElement.setAttribute("transform", `translate(0 ${offset})`);
  } else {
    axisElement.setAttribute("transform", `translate(${offset} 0)`);
  }
  const origin = element.querySelector(".axis-origin");
  if (!origin) return;
  const x = element.dataset.type === "coordinates"
    ? Number(element.dataset.axisX || 0)
    : Number(element.querySelector('[data-axis="y"]')?.dataset.offset || 0);
  const y = element.dataset.type === "coordinates"
    ? Number(element.dataset.axisY || 0)
    : Number(element.querySelector('[data-axis="x"]')?.dataset.offset || 0);
  origin.setAttribute("transform", `translate(${x} ${y})`);
}

function setPartPosition(part, x, y) {
  part.dataset.x = String(x);
  part.dataset.y = String(y);
  part.setAttribute("transform", `translate(${x} ${y})`);
}

function makeSegmentMarkup(type, first, second) {
  const centerX = (first.x + second.x) / 2;
  const centerY = (first.y + second.y) / 2;
  const p1x = first.x - centerX;
  const p1y = first.y - centerY;
  const p2x = second.x - centerX;
  const p2y = second.y - centerY;
  const dashClass = type === "dashSegment" ? " dashed-line" : "";
  return {
    x: centerX,
    y: centerY,
    markup: `<path class="shape-no-fill${dashClass}" d="M${p1x} ${p1y}L${p2x} ${p2y}"/><circle class="solid-dot" cx="${p1x}" cy="${p1y}" r="3"/><circle class="solid-dot" cx="${p2x}" cy="${p2y}" r="3"/>`,
  };
}

function makePlainSegmentMarkup(first, second) {
  const centerX = (first.x + second.x) / 2;
  const centerY = (first.y + second.y) / 2;
  return {
    x: centerX,
    y: centerY,
    markup: `<path class="shape-no-fill" d="M${first.x - centerX} ${first.y - centerY}L${second.x - centerX} ${second.y - centerY}"/>`,
  };
}

function updateLinePreview(point) {
  previewLayer.replaceChildren();
  if (!lineToolActive || !lineFirstPoint) return;
  const preview = document.createElementNS("http://www.w3.org/2000/svg", "g");
  const dashClass = lineToolType === "dashSegment" ? " dashed-line" : "";
  preview.setAttribute("class", `line-preview${dashClass}`);
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", `M${lineFirstPoint.x} ${lineFirstPoint.y}L${point.x} ${point.y}`);
  preview.append(path);
  for (const marker of [lineFirstPoint, point]) {
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", String(marker.x));
    circle.setAttribute("cy", String(marker.y));
    circle.setAttribute("r", "4");
    preview.append(circle);
  }
  previewLayer.append(preview);
}

function cancelLineTool() {
  lineToolActive = false;
  lineFirstPoint = null;
  if (activeToolButton) {
    activeToolButton.classList.remove("tool-active");
    activeToolButton.setAttribute("aria-pressed", "false");
    activeToolButton = null;
  }
  previewLayer.replaceChildren();
}

function freeCurvePath(points, origin = null) {
  const coordinates = points.map((point) => ({
    x: point.x - (origin?.x || 0),
    y: point.y - (origin?.y || 0),
  }));
  const formatPoint = ({ x, y }) => `${x.toFixed(2)} ${y.toFixed(2)}`;
  if (coordinates.length === 2) {
    return `M${formatPoint(coordinates[0])}L${formatPoint(coordinates[1])}`;
  }

  let path = `M${formatPoint(coordinates[0])}`;
  for (let index = 1; index < coordinates.length - 1; index += 1) {
    const current = coordinates[index];
    const next = coordinates[index + 1];
    const midpoint = { x: (current.x + next.x) / 2, y: (current.y + next.y) / 2 };
    path += `Q${formatPoint(current)} ${formatPoint(midpoint)}`;
  }
  return `${path}L${formatPoint(coordinates[coordinates.length - 1])}`;
}

function cancelFreeCurveTool() {
  if (!freeCurveToolActive && !freeCurveDrawing) return;
  freeCurveToolActive = false;
  freeCurveDrawing?.preview.remove();
  freeCurveDrawing = null;
  if (freeCurveToolButton) {
    freeCurveToolButton.classList.remove("tool-active");
    freeCurveToolButton.setAttribute("aria-pressed", "false");
    freeCurveToolButton = null;
  }
  canvas.classList.remove("free-curve-mode");
  updateDraggableTriangleVertexHandles();
  updateStatus();
}

function activateFreeCurveTool(button) {
  if (freeCurveToolActive && freeCurveToolButton === button) {
    cancelFreeCurveTool();
    selectShape(null);
    return;
  }
  cancelLineTool();
  cancelFreeCurveTool();
  freeCurveToolActive = true;
  freeCurveToolButton = button;
  freeCurveToolButton.classList.add("tool-active");
  freeCurveToolButton.setAttribute("aria-pressed", "true");
  canvas.classList.add("free-curve-mode");
  selectShape(null);
  updateStatus();
}

function finishFreeCurveDrawing(cancelled = false) {
  if (!freeCurveDrawing) return;
  const { points, preview } = freeCurveDrawing;
  freeCurveDrawing = null;
  preview.remove();
  if (!cancelled && points.length > 1) {
    const origin = points[0];
    const markup = `<path class="shape-no-fill" d="${freeCurvePath(points, origin)}"/>`;
    createGeometry("freeCurve", "任意曲线", markup, origin.x, origin.y);
    cancelFreeCurveTool();
  }
  updateStatus();
}

function activateLineTool(type, button) {
  if (lineToolActive && activeToolButton === button) {
    cancelLineTool();
    selectShape(null);
    return;
  }
  cancelFreeCurveTool();
  cancelLineTool();
  lineToolActive = true;
  lineToolType = type;
  activeToolButton = button;
  activeToolButton.classList.add("tool-active");
  activeToolButton.setAttribute("aria-pressed", "true");
  selectShape(null);
  updateStatus();
}

function installCoordinateButtons() {
  document.querySelectorAll("#shape-grid [data-coordinate-option]").forEach((shapeButton) => {
    const item = document.createElement("div");
    item.className = "shape-item has-axes";
    shapeButton.before(item);
    item.append(shapeButton);

    const shapeName = shapeButton.querySelector("span:last-child").textContent;
    const axesButton = document.createElement("button");
    axesButton.type = "button";
    axesButton.className = "axes-add-button";
    axesButton.dataset.addWithAxes = shapeButton.dataset.shape;
    axesButton.title = `添加带直角坐标系的${shapeName}`;
    axesButton.setAttribute("aria-label", axesButton.title);
    axesButton.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 15h13m-4-4 4 4-4 4M6 17V3m-3 3 3-3 3 3"/></svg>';
    item.append(axesButton);
  });
}

installCoordinateButtons();

document.getElementById("shape-grid").addEventListener("click", (event) => {
  const axesButton = event.target.closest("[data-add-with-axes]");
  if (axesButton) {
    cancelAngleBisectorTool();
    cancelAltitudeTool();
    cancelFreeCurveTool();
    cancelLineTool();
    addShape(axesButton.dataset.addWithAxes, true);
    return;
  }

  const button = event.target.closest("[data-shape]");
  if (!button) return;
  cancelAngleBisectorTool();
  cancelAltitudeTool();
  if (button.dataset.shape === "freeCurve") {
    activateFreeCurveTool(button);
    return;
  }
  if (button.dataset.shape === "segment" || button.dataset.shape === "dashSegment") {
    activateLineTool(button.dataset.shape, button);
    return;
  }
  cancelFreeCurveTool();
  cancelLineTool();
  addShape(button.dataset.shape);
});

canvas.addEventListener("pointerdown", (event) => {
  const point = pointInCanvas(event);
  if (freeCurveToolActive) {
    if (event.button !== 0) return;
    if (freeCurveDrawing) {
      event.preventDefault();
      return;
    }
    const preview = document.createElementNS(svgNamespace, "path");
    preview.setAttribute("class", "free-curve-preview");
    freeCurveDrawing = { points: [point], preview, pointerId: event.pointerId };
    previewLayer.replaceChildren(preview);
    canvas.setPointerCapture(event.pointerId);
    event.preventDefault();
    return;
  }
  if (altitudeTarget) {
    const target = altitudeTarget;
    const vertices = polygonCanvasPoints(target);
    const vertexIndex = vertices ? nearestPolygonVertex(point, vertices) : -1;
    if (vertexIndex < 0) {
      selectionStatus.textContent = "请点击高亮的顶点，按 Esc 取消";
      event.preventDefault();
      return;
    }

    const endpoint = altitudeEndpoint(vertices, vertexIndex);
    if (!endpoint) {
      selectionStatus.textContent = "无法计算垂线：三角形已退化";
      event.preventDefault();
      return;
    }

    const segment = makePlainSegmentMarkup(vertices[vertexIndex], endpoint);
    cancelAltitudeTool();
    createGeometry("segment", "垂线", segment.markup, segment.x, segment.y);
    event.preventDefault();
    return;
  }
  if (angleBisectorTarget) {
    const target = angleBisectorTarget;
    const vertices = polygonCanvasPoints(target);
    const vertexIndex = vertices ? nearestPolygonVertex(point, vertices) : -1;
    if (vertexIndex < 0) {
      selectionStatus.textContent = "请点击高亮的顶点，按 Esc 取消";
      event.preventDefault();
      return;
    }

    const endpoint = angleBisectorEndpoint(vertices, vertexIndex);
    if (!endpoint) {
      selectionStatus.textContent = "无法计算该角的角平分线";
      event.preventDefault();
      return;
    }

    const segment = makePlainSegmentMarkup(vertices[vertexIndex], endpoint);
    cancelAngleBisectorTool();
    createGeometry("segment", "角平分线", segment.markup, segment.x, segment.y);
    event.preventDefault();
    return;
  }
  if (lineToolActive) {
    if (!lineFirstPoint) {
      lineFirstPoint = point;
      updateLinePreview(point);
      updateStatus();
    } else if (Math.hypot(point.x - lineFirstPoint.x, point.y - lineFirstPoint.y) < 2) {
      selectionStatus.textContent = "请点击与第一个点不同的位置";
    } else {
      const segment = makeSegmentMarkup(lineToolType, lineFirstPoint, point);
      const name = lineToolType === "dashSegment" ? "虚线段" : "线段";
      createGeometry(lineToolType, name, segment.markup, segment.x, segment.y);
      cancelLineTool();
      updateStatus();
    }
    event.preventDefault();
    return;
  }

  const axisTarget = event.target.closest(".axis-draggable");
  const partTarget = event.target.closest(".geometry-part");
  const target = event.target.closest(".geometry");
  if (!target) {
    selectShape(null);
    return;
  }
  selectShape(target, partTarget || axisTarget);
  if (draggableTriangleVertexOrder[target.dataset.type]) {
    const vertices = polygonCanvasPoints(target);
    const vertexIndex = vertices ? nearestPolygonVertex(point, vertices) : -1;
    if (vertexIndex >= 0) {
      const localPoint = pointInShape(target, point);
      dragging = {
        element: target,
        vertexIndex,
        dx: localPoint.x - getVertexPositions(target)[vertexIndex][0],
        dy: localPoint.y - getVertexPositions(target)[vertexIndex][1],
      };
    } else {
      dragging = {
        element: target,
        dx: point.x - Number(target.dataset.x),
        dy: point.y - Number(target.dataset.y),
      };
    }
  } else if (axisTarget) {
    const axis = axisTarget.dataset.axis;
    const localPoint = pointInShape(target, point);
    dragging = {
      element: target,
      axisElement: axisTarget,
      axis,
      startPointer: axis === "x" ? localPoint.y : localPoint.x,
      startOffset: axisPosition(target, axis, axisTarget),
    };
  } else if (partTarget?.dataset.part === "graph") {
    const localPoint = pointInShape(target, point);
    dragging = {
      element: target,
      part: partTarget,
      dx: localPoint.x - Number(partTarget.dataset.x || 0),
      dy: localPoint.y - Number(partTarget.dataset.y || 0),
    };
  } else {
    dragging = {
      element: target,
      dx: point.x - Number(target.dataset.x),
      dy: point.y - Number(target.dataset.y),
    };
  }
  canvas.setPointerCapture(event.pointerId);
  event.preventDefault();
});

canvas.addEventListener("pointermove", (event) => {
  const point = pointInCanvas(event);
  if (freeCurveDrawing?.pointerId === event.pointerId) {
    const previous = freeCurveDrawing.points[freeCurveDrawing.points.length - 1];
    if (Math.hypot(point.x - previous.x, point.y - previous.y) >= 1.5) {
      freeCurveDrawing.points.push(point);
      freeCurveDrawing.preview.setAttribute("d", freeCurvePath(freeCurveDrawing.points));
    }
    return;
  }
  if (altitudeTarget) {
    updateAltitudePreview(point);
    return;
  }
  if (angleBisectorTarget) {
    updateAngleBisectorPreview(point);
    return;
  }
  if (lineToolActive && lineFirstPoint) updateLinePreview(point);
  if (!dragging) return;

  if (Number.isInteger(dragging.vertexIndex)) {
    const localPoint = pointInShape(dragging.element, point);
    const vertices = getVertexPositions(dragging.element);
    vertices[dragging.vertexIndex] = [
      localPoint.x - dragging.dx,
      localPoint.y - dragging.dy,
    ];
    updateDraggableTriangle(dragging.element, vertices);
    updateDraggableTriangleVertexHandles();
    return;
  }

  if (dragging.axis) {
    const localPoint = pointInShape(dragging.element, point);
    const currentPointer = dragging.axis === "x" ? localPoint.y : localPoint.x;
    setAxisPosition(
      dragging.element,
      dragging.axis,
      dragging.startOffset + currentPointer - dragging.startPointer,
      dragging.axisElement,
    );
    return;
  }
  if (dragging.part) {
    const localPoint = pointInShape(dragging.element, point);
    setPartPosition(dragging.part, localPoint.x - dragging.dx, localPoint.y - dragging.dy);
    return;
  }
  dragging.element.dataset.x = String(point.x - dragging.dx);
  dragging.element.dataset.y = String(point.y - dragging.dy);
  setScale(dragging.element, Number(dragging.element.dataset.scale));
});

function stopDragging() {
  dragging = null;
}
canvas.addEventListener("pointerup", (event) => {
  if (freeCurveDrawing?.pointerId === event.pointerId) finishFreeCurveDrawing();
  stopDragging();
});
canvas.addEventListener("pointercancel", (event) => {
  if (freeCurveDrawing?.pointerId === event.pointerId) finishFreeCurveDrawing(true);
  stopDragging();
});

canvas.addEventListener("wheel", (event) => {
  if (lineToolActive || freeCurveToolActive || angleBisectorTarget || altitudeTarget) return;
  const target = event.target.closest(".geometry");
  if (!target) return;
  event.preventDefault();
  selectShape(target);
  const factor = event.deltaY < 0 ? 1.08 : 1 / 1.08;
  setScale(target, Number(target.dataset.scale) * factor);
}, { passive: false });

lineWidthInput.addEventListener("input", () => {
  currentLineWidth = Number(lineWidthInput.value);
  lineWidthValue.value = String(currentLineWidth);
  layer.querySelectorAll(".geometry").forEach((shape) => {
    shape.style.setProperty("--line-width", String(currentLineWidth));
  });
});

function updateSelectedCurve() {
  if (!selected || (!isParabola(selected.dataset.type) && !isHyperbola(selected.dataset.type))) return;
  selected.dataset.opening = curveOpeningInput.value;
  curveOpeningValue.value = curveOpeningInput.value;
  selected.dataset.length = curveLengthInput.value;
  curveLengthValue.value = curveLengthInput.value;
  const markup = curveMarkup(
    selected.dataset.type,
    Number(selected.dataset.opening),
    Number(selected.dataset.length),
  );
  if (selected.dataset.withAxes === "true") {
    selected.querySelector(".graph-part").innerHTML = markup;
  } else {
    selected.innerHTML = markup;
  }
}

curveOpeningInput.addEventListener("input", updateSelectedCurve);
curveLengthInput.addEventListener("input", updateSelectedCurve);

document.getElementById("scale-up").addEventListener("click", () => {
  cancelAngleBisectorTool();
  cancelAltitudeTool();
  if (selected) setScale(selected, Number(selected.dataset.scale) * 1.15);
});
document.getElementById("scale-down").addEventListener("click", () => {
  cancelAngleBisectorTool();
  cancelAltitudeTool();
  if (selected) setScale(selected, Number(selected.dataset.scale) / 1.15);
});
document.getElementById("delete-shape").addEventListener("click", () => {
  if (!selected) return;
  cancelAngleBisectorTool();
  cancelAltitudeTool();
  selected.remove();
  selectShape(null);
});
vertexLabelButton.addEventListener("click", () => {
  cancelAngleBisectorTool();
  cancelAltitudeTool();
  toggleVertexLabels();
});
midpointButton.addEventListener("click", () => {
  cancelAngleBisectorTool();
  cancelAltitudeTool();
  toggleMidpointMarkers();
});
angleBisectorButton.addEventListener("click", toggleAngleBisectorTool);
altitudeButton.addEventListener("click", toggleAltitudeTool);
document.getElementById("save-canvas").addEventListener("click", saveCanvasToFile);
document.getElementById("open-canvas").addEventListener("click", () => canvasFileInput.click());
document.getElementById("export-png").addEventListener("click", exportCanvasAsPng);
document.getElementById("export-pdf").addEventListener("click", exportCanvasAsPdf);
canvasFileInput.addEventListener("change", async () => {
  const [file] = canvasFileInput.files;
  if (!file) return;
  try {
    await openCanvasFile(file);
  } catch (error) {
    window.alert(`打开画布失败：${error.message}`);
  } finally {
    canvasFileInput.value = "";
  }
});
document.getElementById("clear-canvas").addEventListener("click", () => {
  cancelAngleBisectorTool();
  cancelAltitudeTool();
  cancelFreeCurveTool();
  cancelLineTool();
  layer.replaceChildren();
  selectShape(null);
});
document.getElementById("add-text").addEventListener("click", addText);
textInput.addEventListener("input", normalizeTextInput);
textSizeInput.addEventListener("input", updateSelectedFontSize);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    cancelAngleBisectorTool();
    cancelAltitudeTool();
    cancelFreeCurveTool();
    cancelLineTool();
    selectShape(null);
  }
  const editingText = event.target === textInput;
  if ((event.key === "Delete" || event.key === "Backspace") && selected
    && !lineToolActive && !freeCurveToolActive && !editingText) {
    cancelAngleBisectorTool();
    cancelAltitudeTool();
    selected.remove();
    selectShape(null);
  }
});

updateStatus();
