/* Lay out the original relationships without changing their direction. */
const NotebookFlow = (() => {
  const cardWidth = 176;
  const cardHeight = 54;
  const columnStep = 250;
  const rowStep = 82;
  const margin = 32;

  function layout(nodes, edges) {
    const outgoing = new Map(nodes.map(node => [node.id, []]));
    const incoming = new Map(nodes.map(node => [node.id, 0]));
    for (const edge of edges) {
      outgoing.get(edge.from).push(edge);
      incoming.set(edge.to, incoming.get(edge.to) + 1);
    }

    // Edges that close a cycle are drawn separately above the columns.
    const visited = new Set(), onPath = new Set(), feedback = new Set(), order = [];
    function visit(id) {
      if (visited.has(id)) return;
      visited.add(id);
      onPath.add(id);
      for (const edge of outgoing.get(id)) {
        if (onPath.has(edge.to)) feedback.add(edge.id);
        else visit(edge.to);
      }
      onPath.delete(id);
      order.push(id);
    }
    for (const node of nodes) if (!incoming.get(node.id)) visit(node.id);
    for (const node of nodes) visit(node.id);

    const ranks = new Map(nodes.map(node => [node.id, 0]));
    for (const id of order.reverse()) {
      for (const edge of outgoing.get(id)) {
        if (!feedback.has(edge.id)) ranks.set(edge.to, Math.max(ranks.get(edge.to), ranks.get(id) + 1));
      }
    }

    const columns = Array.from({length: Math.max(0, ...ranks.values()) + 1}, () => []);
    for (const node of nodes) columns[ranks.get(node.id)].push(node.id);
    const paths = new Map(), links = new Map(nodes.map(node => [node.id, [[], []]]));
    for (const [index, edge] of edges.entries()) {
      if (feedback.has(edge.id)) continue;
      const points = [edge.from];
      for (let layer = ranks.get(edge.from) + 1; layer < ranks.get(edge.to); layer++) {
        // Invisible slots keep long arrows out of intervening cards.
        const slot = `via:${index}:${layer}`;
        points.push(slot);
        columns[layer].push(slot);
        links.set(slot, [[], []]);
      }
      points.push(edge.to);
      for (let step = 1; step < points.length; step++) {
        links.get(points[step - 1])[1].push(points[step]);
        links.get(points[step])[0].push(points[step - 1]);
      }
      paths.set(edge.id, points);
    }

    const row = new Map(columns.flatMap(column => column.map((id, index) => [id, index])));
    for (const direction of [0, 1, 0, 1]) {
      const sweep = direction === 0 ? columns : [...columns].reverse();
      for (const column of sweep) {
        const scores = new Map(column.map(id => {
          const nearer = links.get(id)[direction];
          return [id, nearer.length ? nearer.reduce((sum, peer) => sum + row.get(peer), 0) / nearer.length : row.get(id)];
        }));
        column.sort((a, b) => scores.get(a) - scores.get(b));
        column.forEach((id, index) => row.set(id, index));
      }
    }

    const rows = Math.max(1, ...columns.map(column => column.length));
    const top = margin + feedback.size * 17;
    const positions = new Map();
    columns.forEach((column, x) => column.forEach((id, y) => positions.set(id, {
      x: margin + x * columnStep,
      y: top + cardHeight / 2 + (y + (rows - column.length) / 2) * rowStep,
    })));

    let feedbackIndex = 0;
    const routes = edges.map((edge, index) => {
      const from = positions.get(edge.from), to = positions.get(edge.to);
      if (feedback.has(edge.id)) {
        const lane = 16 + feedbackIndex++ * 17;
        const start = from.x + cardWidth, exit = start + 24, entry = to.x - 20;
        return {edge, feedback: true, path: `M${start},${from.y} H${exit} V${lane} H${entry} V${to.y} H${to.x}`};
      }
      const points = paths.get(edge.id).map(id => positions.get(id));
      const offset = (index % 5 - 2) * 6;
      let path = `M${from.x + cardWidth},${from.y}`;
      for (let step = 1; step < points.length; step++) {
        const previous = points[step - 1], next = points[step];
        const bend = (previous.x + cardWidth + next.x) / 2 + offset;
        path += ` H${bend} V${next.y} H${next.x}`;
      }
      return {edge, feedback: false, path};
    });
    return {positions, routes, cardWidth, cardHeight,
      width: margin * 2 + (columns.length - 1) * columnStep + cardWidth + 12,
      height: top + cardHeight + (rows - 1) * rowStep + margin};
  }

  return {layout};
})();
