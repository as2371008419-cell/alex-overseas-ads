/** Draw a self-contained, print-sized landscape certificate. No font or image requests. */
export function drawCertificate(
  canvas: HTMLCanvasElement,
  data: { name: string; score: number; date: string; code: string; sample?: boolean }
): void {
  const w = 2100, h = 1485, mid = w / 2
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')
  if (!g) throw new Error('当前浏览器无法绘制证书')
  const ctx = g
  const navy = '#102b5a', blue = '#164eb7', muted = '#465f85'
  const sans = '"Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Heiti SC", "Heiti TC", "Songti SC", sans-serif'
  const serif = 'Georgia, "Songti SC", "STSong", "Noto Serif CJK SC", SimSun, serif'
  const tau = Math.PI * 2
  type Ink = string | CanvasGradient
  function fade(x: number, y: number, x2: number, y2: number, colors: string[]) {
    const gradient = ctx.createLinearGradient(x, y, x2, y2)
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color))
    return gradient
  }
  function stroke(ink: Ink, width: number) {
    ctx.lineWidth = width
    ctx.strokeStyle = ink
    ctx.stroke()
  }
  function path(pts: number[], ink: Ink, width = 0) {
    ctx.beginPath()
    ctx.moveTo(pts[0], pts[1])
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1])
    if (width) stroke(ink, width)
    else {
      ctx.closePath()
      ctx.fillStyle = ink
      ctx.fill()
    }
  }
  function circle(x: number, y: number, r: number, ink: Ink, width = 0) {
    ctx.beginPath()
    ctx.arc(x, y, r, 0, tau)
    if (width) stroke(ink, width)
    else {
      ctx.fillStyle = ink
      ctx.fill()
    }
  }
  function facet(x: number, y: number, r: number, ink: Ink) {
    path([x, y-r, x+r, y, x, y+r, x-r, y], ink)
  }
  function text(value: string, x: number, y: number, size: number, weight: number, ink: Ink,
                options: { family?: string; spacing?: number; max?: number } = {}) {
    const { family = sans, spacing = 0, max = w - 360 } = options
    ctx.save()
    ctx.translate(x, y)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = weight + ' ' + size + 'px ' + family
    ctx.fillStyle = ink
    // Keep names intact, including combining marks. Only static labels use letter spacing.
    const letters = spacing ? Array.from(value) : [value]
    const widths = letters.map(c => ctx.measureText(c).width)
    const total = widths.reduce((a, b) => a + b, 0) + (letters.length - 1) * spacing
    const scale = Math.min(1, max / Math.max(total, 1))
    ctx.scale(scale, scale)
    let left = -total / 2
    letters.forEach((c, i) => {
      ctx.fillText(c, left + widths[i] / 2, 0)
      left += widths[i] + spacing
    })
    ctx.restore()
  }

  // A folded plane is repeated on the academy wordmark and the embossed seal.
  function plane(x: number, y: number, size: number, foil = false) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(size / 100, size / 100)
    const paint = foil
      ? ['#fff5c5', '#edbb58', '#be771f', '#fff1a4']
      : ['#579cfc', '#1560de', '#0d3d9b', '#b5dcff']
    path([-53,-8, 51,-44, -20,8], paint[0])
    path([-20,8, 51,-44, -11,41], paint[2])
    path([-11,41, -6,14, 11,19], paint[3])
    path([-8,13, 51,-44, 25,39], paint[1])
    ctx.restore()
  }

  ctx.save()
  ctx.fillStyle = fade(0, 0, w, h, ['#dfedff','#fbfdff','#ffffff','#fafcff','#dfedff'])
  ctx.fillRect(0, 0, w, h)
  // Etched latitude and longitude lines recede towards the writing area.
  ctx.save()
  ctx.beginPath()
  ctx.rect(51, 51, w - 102, h - 102)
  ctx.clip()
  for (let side = 0; side < 2; side++) {
    ctx.save()
    if (side) { ctx.translate(w, h); ctx.rotate(Math.PI) }
    ctx.translate(-226, 629)
    ctx.rotate(-0.46)
    const r = 682
    for (let i = 1; i <= 28; i++) {
      ctx.beginPath()
      ctx.ellipse(0, 0, r * Math.sin(Math.PI * i / 56), r, 0, 0, tau)
      stroke('rgba(40,114,214,0.16)', 1.4)
    }
    for (let i = -16; i <= 16; i++) {
      const a = i * Math.PI / 35
      ctx.beginPath()
      ctx.ellipse(0, r * Math.sin(a), r * Math.cos(a), r * Math.cos(a) * 0.104, 0, 0, tau)
      stroke('rgba(40,114,214,0.115)', 1.5)
    }
    ctx.restore()
    ctx.save()
    if (side) { ctx.translate(w, h); ctx.rotate(Math.PI) }
    // A family of adjoining curves doubles as the fine-line security print.
    for (let i = 0; i <= 42; i++) {
      const t = i / 42
      ctx.beginPath()
      ctx.moveTo(0, 812 + 430 * t)
      ctx.bezierCurveTo(293 + 170*t, 1370 - 490*t, 460 - 320*t, 1390 + 75*t, 995 - 690*t, 1490)
      stroke('rgba(31,101,216,0.21)', 1.25)
    }
    ctx.restore()
  }
  const mist = ctx.createRadialGradient(mid, h/2, 370, mid, h/2, 1055)
  mist.addColorStop(0, '#ffffff')
  mist.addColorStop(.57, 'rgba(255,255,255,.84)')
  mist.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = mist
  ctx.fillRect(0, 0, w, h)
  ctx.restore()

  // Twin engraved frames with stepped corner ornaments.
  const edge = fade(0, 0, w, h, ['#133879','#4b82d4','#1b478f','#719bd9','#103678'])
  const gold = fade(0, 0, w, h, ['#995a10','#e6be71','#bc8126','#ebce89','#995a10'])
  ctx.strokeStyle = edge
  ctx.lineWidth = 5
  ctx.strokeRect(48, 48, w - 96, h - 96)
  ctx.lineWidth = 1.9
  ctx.strokeStyle = gold
  ctx.strokeRect(63, 63, w - 126, h - 126)
  for (const sx of [1, -1]) for (const sy of [1, -1]) {
    ctx.save()
    ctx.translate(sx > 0 ? 0 : w, sy > 0 ? 0 : h)
    ctx.scale(sx, sy)
    path([78, 340, 78, 150, 150, 78, 340, 78], '#285797', 2)
    path([91, 214, 91, 91, 214, 91], '#285797', 2)
    facet(114, 114, 12, '#c78d36')
    facet(114, 114, 5.5, '#fff6d9')
    ctx.restore()
  }

  plane(mid-242, 190, 83)
  text('Alex', mid-129, 194, 56, 700, navy)
  text('海外投放学院', mid+114, 194, 44, 600, navy, { spacing: 3 })
  text('海外投放初级证书', mid, 359, 120, 700, navy, { family: serif, spacing: 9 })
  text('CERTIFICATE OF ACHIEVEMENT', mid, 487, 30, 600, blue, { spacing: 7 })
  for (const dir of [1, -1]) {
    const a = mid + dir * 376, b = mid + dir * 604
    path([a,487,b,487], fade(a,0,b,0,['#af7620','#e1bd77','rgba(222,174,92,0)']), 2)
    facet(a, 487, 7, '#c38a36')
  }

  text(data.name, mid, 663, 100, 700, '#133f81', {family: serif, max: 1360})
  path([377,757,w-377,757], fade(377,0,w-377,0,['#ffffff','#a8c2e5','#658cc8','#a8c2e5','#ffffff']), 2.3)
  text('已完成并通过海外广告投放入门考试（共 50 题）', mid, 844, 44, 500, navy, { spacing: 1 })
  text(data.score + ' / 100', 557, 1076, 72, 600, blue)
  text(data.date, w - 557, 1078, 57, 600, blue, { max: 585 })
  for (const x of [557, w - 557]) {
    path([x-200,1145,x+200,1145], '#9fb5d7', 1.6)
    text(x === 557 ? '考试成绩' : '通过日期', x, 1198, 36, 500, muted, { spacing: 6 })
  }

  ctx.save()
  ctx.translate(mid, 1088)
  // Satin ribbon tails, a pleated gold rim and a dark enamel centre.
  for (const s of [-1,1]) {
    ctx.save()
    ctx.scale(s,1)
    path([0,86,86,60,113,182,70,164,41,197], fade(34,80,86,169,['#0c306a','#195cc4','#103579']))
    path([79,77,101,172], '#ebc279', 3)
    ctx.restore()
  }
  const foil = fade(-106,-108,85,115,['#a56418','#eeb853','#fff2ba','#c6872b','#fee3a0','#ad6619'])
  const radial = (a: number, r: number) => [Math.cos(a) * r, Math.sin(a) * r]
  for (let i = 0; i < 48; i++) {
    const a = i * tau / 48, d = tau / 96
    path([0,0,...radial(a-d,127),...radial(a,137)], '#c3852e')
    path([0,0,...radial(a,137),...radial(a+d,127)], foil)
  }
  circle(0,0,122,foil)
  circle(0,0,116,'#a5681b',2)
  circle(0,0,110,'#ffedaf',3)
  circle(0,0,99, fade(-76,-85,80,74,['#2454a8','#163e7d','#0d2d61']))
  circle(0,0,95,'#f2ca78',2.4)
  for (let i = 0; i < 64; i++) {
    const [x,y] = radial(i * tau / 64, 85)
    if (i%8 === 0) facet(x,y,5, '#fce3a0')
    else circle(x,y,1.8, '#ecc573')
  }
  plane(0,0,115,true)
  ctx.restore()

  text('证书编号  ' + data.code + '     ·     个人课程学习证明', mid, 1352, 31, 500, muted, {max: 1430})
  if (data.sample) {
    ctx.save()
    ctx.translate(mid, h/2)
    ctx.rotate(-0.32)
    ctx.globalAlpha = 0.09
    text('样本', 0, 0, 290, 800, blue, {spacing: 24})
    ctx.restore()
    ctx.fillStyle = blue
    ctx.fillRect(1646, 149, 299, 82)
    text('样本  SAMPLE', 1795, 190, 35, 700, '#fff', {max: 266})
  }
  ctx.restore()
}
