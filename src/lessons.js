// Lesson scripts. Each scene: badge, title, step (0 = intro), cap (spoken subtitle), notes[],
// segs: [{a, n, cap, note, fast}], setup (string, optional: default = inverse of all segs), mask, summary
const SUNE_FLIP = "F R U R' U' F'";
const MASKS = {
  all: () => true,
  ctr: c => c.kind === 'center',
  edg: c => c.kind === 'edge',
  cor: c => c.kind === 'corner',
  cross: c => c.kind === 'center' || (c.kind === 'edge' && c.has.W),
  white: c => c.kind === 'center' || c.has.W,
  white2: c => c.has.W,
  layer1: c => c.kind === 'center' || c.bot,
  f2l: c => c.kind === 'center' || !c.top,
  yTop: (c, col) => !c.top || c.kind === 'center' || col === 'Y',
  yTopE: (c, col) => !c.top || c.kind !== 'corner' || col === 'Y',
  noCor: c => c.kind !== 'corner',
  wyCtr: c => c.kind === 'center' && (c.has.W || c.has.Y),
  yauCross: c => (c.kind === 'center' && (c.has.W || c.has.Y)) || (c.kind === 'edge' && c.has.W),
  yauCtr: c => c.kind === 'center' || (c.kind === 'edge' && c.has.W),
};

// ---- Bước "mặt trắng / tầng 1" dùng chung cho cách Theo tầng (match=true) và Ortega (match=false) ----
const SEXY = "R U R' U'";
function layer1Scenes(match) {
  const bd = 'Bước 1/3', ttl = match ? 'Mặt trắng + tầng 1' : 'Mặt trắng';
  const goal = match
    ? 'Mục tiêu bước một: bốn góc trắng nằm ở đáy, màu trắng hướng xuống, và hai góc kề nhau có cùng màu ở mặt bên giữa chúng.'
    : 'Mục tiêu bước một: bốn góc trắng nằm ở đáy, màu trắng hướng xuống. Cách này không cần khớp màu bên hông.';
  const scenes = [
    { badge: bd, title: ttl, step: 1, mask: 'white2', setup: "R U R' U2 R U2 R' U' F' U F",
      cap: goal + ' Ta lắp từng góc trắng một, và chỉ dùng một công thức: R, U, R phẩy, U phẩy.',
      notes: match
        ? ['Mục tiêu: mặt trắng ở đáy ✓', 'Hai góc kề nhau ở đáy CHUNG 1 màu ở mặt giữa chúng', 'Công thức chèn góc: R U R\' U\'']
        : ['Mục tiêu: mặt trắng ở đáy ✓', 'Không cần khớp màu bên hông', 'Công thức chèn góc: R U R\' U\''],
      segs: [] },
    { badge: bd, title: ttl + ': góc đầu tiên', step: 1, mask: 'white2',
      cap: 'Góc đầu tiên: chọn một góc trắng bất kỳ ở tầng trên, xoay mặt trên U để đưa nó tới trước bên phải, rồi lặp công thức cho tới khi màu trắng hướng xuống. Đây là góc chuẩn, các góc sau lắp quanh nó. Nếu đã có một góc trắng hướng xuống ở đáy thì dùng luôn nó làm góc chuẩn.',
      notes: ['Chọn 1 góc trắng bất kỳ → TRƯỚC-PHẢI, tầng trên', 'Lặp R U R\' U\' tới khi trắng hướng XUỐNG', 'Đã có góc trắng hướng xuống ở đáy → dùng luôn'],
      segs: [{ a: SEXY, n: 3 }] },
    { badge: bd, title: ttl + ': chọn góc và chỗ trống', step: 1, mask: 'white2', setup: "R U R' U2 R U2 R' U' F' U F",
      cap: match
        ? 'Các góc tiếp theo: chọn một góc trắng có MỘT màu bên hông trùng với màu bên hông của góc đã lắp. Chỗ của nó là chỗ ngay bên cạnh góc đã lắp, ở mặt có màu trùng đó. Xoay cả khối y cho chỗ trống ấy nằm ở trước bên phải dưới đáy. Rồi xoay mặt trên U để đưa góc cần lắp lên ngay trên chỗ trống.'
        : 'Các góc tiếp theo: chọn một chỗ trống bất kỳ ở đáy, xoay cả khối y cho chỗ trống ấy nằm ở trước bên phải. Rồi xoay mặt trên U để đưa một góc trắng lên ngay trên chỗ trống. Không cần xét màu bên hông.',
      notes: match
        ? ['Chọn góc có 1 màu bên hông TRÙNG góc đã lắp', 'Chỗ trống = ngay cạnh góc đã lắp, trên mặt có màu trùng', 'Xoay cả khối (y) cho chỗ trống ở TRƯỚC-PHẢI, dưới đáy', 'Xoay U đưa góc lên TRÊN chỗ trống', 'Màu đối diện: Trắng–Vàng, Xanh lá–Xanh dương, Đỏ–Cam']
        : ['Chọn chỗ trống bất kỳ → xoay cả khối (y) cho nó ở TRƯỚC-PHẢI', 'Xoay U đưa một góc trắng lên TRÊN chỗ trống'],
      segs: [] },
    { badge: bd, title: ttl + ': trắng nhìn sang phải', step: 1, mask: 'white2',
      cap: 'Góc đã nằm trên chỗ trống ở trước bên phải. Nếu màu trắng của nó nhìn sang phải, chỉ cần làm công thức một lần.',
      notes: ['Trắng nhìn sang PHẢI → 1 lần'], segs: [{ a: SEXY, n: 1 }] },
    { badge: bd, title: ttl + ': trắng nhìn lên', step: 1, mask: 'white2',
      cap: 'Nếu màu trắng của góc nhìn lên trên, làm công thức ba lần.',
      notes: ['Trắng nhìn LÊN → 3 lần'], segs: [{ a: SEXY, n: 3 }] },
    { badge: bd, title: ttl + ': trắng nhìn ra trước', step: 1, mask: 'white2',
      cap: 'Nếu màu trắng của góc nhìn ra phía trước, làm công thức năm lần.',
      notes: ['Trắng nhìn ra TRƯỚC → 5 lần'], segs: [{ a: SEXY, n: 5 }] },
    { badge: bd, title: ttl + ': góc bị kẹt ở đáy', step: 1, mask: 'white2',
      cap: 'Nếu một góc trắng đang nằm ở tầng dưới nhưng màu trắng không hướng xuống' + (match ? ', hoặc nằm sai chỗ so với góc chuẩn' : '') + ', hãy xoay cả khối đưa nó tới trước bên phải dưới đáy, làm công thức một lần để đẩy nó lên tầng trên, rồi lắp lại như bình thường.',
      notes: ['Góc trắng kẹt ở đáy, trắng không hướng xuống', 'Đưa nó tới TRƯỚC-PHẢI dưới đáy', 'Làm 1 lần để đẩy lên, rồi lắp lại'], segs: [{ a: SEXY, n: 1 }] },
    { badge: bd, title: ttl + ': kiểm tra', step: 1, mask: 'all',
      cap: match
        ? 'Lật khối lên kiểm tra: mặt trắng đủ bốn góc, và ở mỗi mặt bên của tầng dưới hai ô phải cùng màu. Sai chỗ nào thì lấy góc đó lên như góc kẹt rồi lắp lại. Xong bước một!'
        : 'Lật khối lên kiểm tra: mặt trắng đủ bốn góc. Màu bên hông chưa cần khớp. Xong bước một!',
      notes: match ? ['Mặt trắng đủ 4 góc ✓', 'Mỗi mặt bên tầng dưới: 2 ô cùng màu ✓'] : ['Mặt trắng đủ 4 góc ✓'],
      segs: [{ a: 'x2' }, { a: 'x2' }] },
  ];
  return scenes;
}



// ---- Ghép tâm 4x4: 4 công thức, mỗi công thức đưa 1 mảnh từ mặt TRÊN vào 1 ô của mặt TRƯỚC ----
const CTR_MAC = {"A": ["mảnh ở mặt TRÊN, góc PHẢI-GẦN (bên phải, gần bạn)", "dưới-phải", "ô DƯỚI-PHẢI của mặt trước", "r U r' U r U' r' U'"], "B": ["mảnh ở mặt TRÊN, góc PHẢI-XA (bên phải, phía sau)", "trên-phải", "ô TRÊN-PHẢI của mặt trước", "r U' r' U' r U r' U"], "C": ["mảnh ở mặt TRÊN, góc TRÁI-XA (bên trái, phía sau)", "trên-trái", "ô TRÊN-TRÁI của mặt trước", "l' U l U l' U' l U'"], "D": ["mảnh ở mặt TRÊN, góc PHẢI-GẦN (bên phải, gần bạn)", "dưới-trái", "ô DƯỚI-TRÁI của mặt trước", "l' U' l U l' U l U'"]};
const CTR_SETUP = {"D": "D U' r2 D' D B u' r U2 B2 U B2 D2 F2 r2 l2 l F' B r' u D r' L2 r r2 B2 L2 B r2", "A": "U2 l r2 D F2 u2 D2 U2 r u r' U2 B2 u' U' U2 r L B' B' u' l2 r u B' D2 F' F L' R2", "B": "U2 D u' F R' R2 L2 u2 u2 F2 u2 r R2 r r2 L L' F2 B2 L2 L2 U' u2 L2 r u F l2 r2 u2", "C": "D' F' R' F r2 F' U L r U R R' L u' R2 u' r' F' r D R2 F F' B' L' L2 F r D l2"};
function centreScenes(badge, step, title, mask) {
  const sc = [{ badge, title: title + ': cách làm', step, mask, setup: CTR_SETUP.A,
    cap: 'Cách ghép một tâm: đặt mặt đang ghép ra phía TRƯỚC. Tìm một mảnh đúng màu nằm ở mặt TRÊN. Xoay mặt trên U cho mảnh đó nằm đúng một trong ba góc dưới đây, rồi làm công thức tương ứng. Mỗi công thức chỉ đổi đúng một ô của mặt trước, và không làm hỏng các mặt khác. Mảnh đúng màu chưa ở mặt trên thì tự xoay các mặt ngoài để đưa nó lên mặt trên, miễn không lấy mất ô đã ghép. Phần này không có công thức cố định, cần luyện nhiều nhất.',
    notes: ['Mặt đang ghép ở phía TRƯỚC', 'Mảnh đúng màu phải nằm ở mặt TRÊN', 'Xoay U để mảnh vào đúng góc, rồi làm công thức', 'Mỗi công thức chỉ đổi 1 ô của mặt trước'], segs: [] }];
  for (const k of ['A', 'B', 'C', 'D']) sc.push({ badge, title: title + ': ' + CTR_MAC[k][2], step, mask, setup: CTR_SETUP[k],
    cap: 'Mảnh đúng màu nằm ở ' + CTR_MAC[k][0] + '. Làm công thức này để đưa nó vào ' + CTR_MAC[k][2] + '. Các ô đã ghép của mặt trước vẫn đứng yên.',
    notes: [CTR_MAC[k][0] + ' → ' + CTR_MAC[k][2]], segs: [{ a: CTR_MAC[k][3] }] });
  return sc;
}

const LESSONS = {
  3: {
    name: 'Rubik 3x3',
    steps: ['Dấu cộng trắng', '4 góc trắng', 'Tầng giữa', 'Dấu cộng vàng', 'Khớp cạnh vàng', 'Góc vàng về đúng chỗ', 'Xoay góc vàng'],
    scenes: [
      { badge: 'Ai cũng làm được', title: 'Giải Rubik 3x3 chỉ với 7 bước', step: 0, mask: 'all',
        setup: "R U2 F' L D2 B R' U F2 L' D B2 U'",
        cap: 'Khối Rubik này trông rối tung đúng không? Chỉ với bảy bước đơn giản, chính bạn cũng sẽ giải được nó như thế này.',
        segs: [{ a: "U B2 D' L F2 U' R B' D2 L' F U2 R'", fast: true, note: 'Xem kết quả trước nhé!' }] },
      { badge: 'Cách học dễ nhất', title: 'Mảnh màu và mảnh xám', step: 0, mask: 'cross', setup: "R U2 F' L D2 B R' U F2 L' D B2 U'",
        cap: 'Bí quyết của bài này: mình chỉ tô màu những mảnh bạn cần để ý, còn lại để màu xám.',
        notes: ['Mảnh có màu = mảnh cần để ý', 'Mảnh xám = tạm bỏ qua'], segs: [] },
      { badge: 'Làm quen', title: 'Tâm: 6 mảnh đứng yên', step: 0, mask: 'ctr',
        cap: 'Mảnh ở chính giữa mỗi mặt gọi là tâm. Tâm không bao giờ đổi chỗ, nên tâm màu gì thì cả mặt đó sẽ là màu ấy.',
        notes: ['TÂM: 6 mảnh, đứng yên mãi mãi'], segs: [{ a: "R U F' L D' B" }] },
      { badge: 'Làm quen', title: 'Cạnh và góc', step: 0, mask: 'edg',
        cap: 'Mảnh có hai màu gọi là cạnh, có mười hai cạnh.', notes: ['CẠNH: 2 màu (12 mảnh)'], segs: [] },
      { badge: 'Làm quen', title: 'Cạnh và góc', step: 0, mask: 'cor',
        cap: 'Mảnh có ba màu gọi là góc, có tám góc.', notes: ['GÓC: 3 màu (8 mảnh)'], segs: [] },
      { badge: 'Làm quen', title: 'Màu đối diện', step: 0, mask: 'all',
        cap: 'Và nhớ nhé: trắng luôn đối diện vàng, xanh lá đối diện xanh dương, đỏ đối diện cam.',
        notes: ['Trắng – Vàng', 'Xanh lá – Xanh dương', 'Đỏ – Cam'], segs: [{ a: 'y', n: 4 }, { a: 'x2 x2' }] },
      { badge: 'Đọc công thức', title: 'R = mặt Phải', step: 0, mask: 'all',
        cap: 'Tiếp theo là cách đọc công thức. Mỗi chữ cái là một mặt. R là mặt phải: R đẩy mặt phải lên trên, R phẩy kéo xuống dưới.',
        segs: [{ a: "R R'" }] },
      { badge: 'Đọc công thức', title: 'U = mặt Trên', step: 0, mask: 'all',
        cap: 'U là mặt trên. U gạt sang trái, U phẩy gạt sang phải.', segs: [{ a: "U U'" }] },
      { badge: 'Đọc công thức', title: 'F = mặt Trước', step: 0, mask: 'all',
        cap: 'F là mặt trước. F xoay thuận chiều kim đồng hồ, F phẩy xoay ngược lại.', segs: [{ a: "F F'" }] },
      { badge: 'Đọc công thức', title: 'L, D và số 2', step: 0, mask: 'all',
        cap: 'L là mặt trái: L kéo xuống, L phẩy đẩy lên. D là mặt dưới: D gạt sang phải, D phẩy gạt sang trái. Còn số 2, như R hai, nghĩa là xoay hai lần.',
        segs: [{ a: "L L' D D' R2 R2" }] },
      { badge: 'Đọc công thức', title: 'Mẹo nhớ', step: 0, mask: 'all',
        cap: 'Mẹo nhớ: nhìn thẳng vào mặt đó, không có dấu phẩy là xoay thuận chiều kim đồng hồ, có dấu phẩy là ngược lại. Còn y là xoay cả khối sang trái. Thử luôn trên tay nhé!',
        notes: ['Không phẩy = thuận kim đồng hồ', "Có phẩy (') = ngược lại"], segs: [{ a: "R R' y y'" }] },
      // Step 1
      { badge: 'Bước 1/7', title: 'Dấu cộng trắng', step: 1, mask: 'cross', setup: "R U2 F' L D2 B R' U F2 L' D B2 U'",
        cap: 'Bước một: làm dấu cộng trắng. Bây giờ chỉ để ý tới các tâm và bốn cạnh có màu trắng.',
        notes: ['Chỉ để ý: 4 cạnh có màu TRẮNG'], segs: [] },
      { badge: 'Bước 1/7', title: 'Bông hoa: cách làm', step: 1, mask: 'cross', setup: "U2 U D' D' R2 B U U' B B2 U' F2 R2 R2 B R' R' F R D2 R2 R y y F' y y F' y y U F'",
        cap: 'Bông hoa là bốn cạnh trắng nằm ở mặt trên, màu trắng hướng lên, quanh tâm vàng. Lấy từng cạnh trắng chưa lên và đưa lên, theo bốn trường hợp: cạnh ở tầng giữa, ở tầng trên, ở tầng dưới trắng hướng xuống, hoặc ở tầng dưới trắng nhìn ra bên. Quy tắc quan trọng: trước khi xoay một mặt để đưa cạnh lên, xoay U cho chỗ nó sắp lên KHÔNG có cánh hoa, kẻo bị đẩy xuống mất.',
        notes: ['BÔNG HOA: 4 cạnh trắng quanh tâm VÀNG', 'Mỗi lần đưa 1 cạnh trắng lên, trắng hướng LÊN', 'Chỗ cạnh sắp lên phải KHÔNG có cánh hoa'], segs: [] },
      { badge: 'Bước 1/7', title: 'Bông hoa: cạnh trắng ở tầng giữa, trắng nhìn ra trước', step: 1, mask: 'cross', setup: "U2 U D' D' R2 B U U' B B2 U' F2 R2 R2 B R' R' F R D2 R2 R y y F' y y F' y y U F'",
        cap: "Cạnh trắng nằm ở tầng giữa, bên phải, màu trắng nhìn ra phía trước. Trước hết xoay mặt trên U cho chỗ ngay trên nó, ở mặt trên bên phải, KHÔNG có cánh hoa. Rồi xoay mặt phải R một lần: cạnh trắng lên mặt trên, trắng hướng lên.",
        notes: ["Tầng giữa, trắng nhìn ra TRƯỚC", "Xoay U cho chỗ trên-phải không có cánh hoa", "Rồi xoay R"], segs: [{ a: "U" }, { a: "R" }] },
      { badge: 'Bước 1/7', title: 'Bông hoa: cạnh trắng ở tầng giữa, trắng nhìn sang phải', step: 1, mask: 'cross', setup: "R2 L' L2 U' U2 L2 D2 U L F' R B' B2 U F' B L' F2 D D' L R y y y F'",
        cap: "Cạnh trắng nằm ở tầng giữa, bên phải, màu trắng nhìn sang phải. Xoay U cho chỗ ngay trên mặt trước KHÔNG có cánh hoa, rồi xoay mặt trước F phẩy một lần: cạnh trắng lên mặt trên, trắng hướng lên.",
        notes: ["Tầng giữa, trắng nhìn sang PHẢI", "Xoay U cho chỗ trên-trước không có cánh hoa", "Rồi xoay F phẩy"], segs: [{ a: "U" }, { a: "F'" }] },
      { badge: 'Bước 1/7', title: 'Bông hoa: cạnh trắng ở tầng trên, trắng nhìn ra bên', step: 1, mask: 'cross', setup: "L2 U2 B' L2 U' F2 B R2 D' R' U' B2 L U' R B R2 B F2 R2 F U2 D D D F U L' y",
        cap: "Cạnh trắng đang ở tầng trên nhưng màu trắng nhìn ra phía trước. Xoay đưa nó tới trên-trước, rồi xoay mặt trước F một lần để nó xuống tầng giữa. Sau đó làm như trường hợp tầng giữa: xoay U cho chỗ trên-phải không có cánh hoa, rồi xoay R.",
        notes: ["Tầng trên, trắng nhìn ra bên", "Xoay F: nó xuống tầng giữa", "Xoay U cho chỗ trên-phải trống, rồi xoay R"], segs: [{ a: "F" }, { a: "U2" }, { a: "R" }] },
      { badge: 'Bước 1/7', title: 'Bông hoa: cạnh trắng ở tầng dưới, trắng hướng xuống', step: 1, mask: 'cross', setup: "F' U2 U2 R' U' U2 L2 R' D' B U2 B' F D2 B2 D' L' B B' F U' F2 y y",
        cap: "Cạnh trắng đang ở tầng dưới, màu trắng hướng xuống. Xoay mặt dưới D để nó nằm ngay dưới mặt trước, rồi xoay U cho chỗ trên-trước KHÔNG có cánh hoa, rồi xoay F hai lần.",
        notes: ["Tầng dưới, trắng hướng XUỐNG", "Xoay U cho chỗ trên-trước không có cánh hoa", "Rồi xoay F hai lần"], segs: [{ a: "U" }, { a: "F2" }] },
      { badge: 'Bước 1/7', title: 'Bông hoa: cạnh trắng ở tầng dưới, trắng nhìn ra bên', step: 1, mask: 'cross', setup: "R2 F B2 U F2 U' B2 F' D2 F2 F2 U2 R' L U R2 D' L' D L U2 R2 y U F' D D U F2",
        cap: "Cạnh trắng đang ở tầng dưới nhưng màu trắng nhìn ra phía trước. Xoay U cho chỗ trên-trước không có cánh hoa, xoay F một lần để nó lên tầng giữa bên trái. Rồi xoay U cho chỗ trên-trái không có cánh hoa, và xoay L phẩy: cạnh trắng lên mặt trên.",
        notes: ["Tầng dưới, trắng nhìn ra bên", "Xoay F: nó lên tầng giữa bên trái", "Xoay U cho chỗ trên-trái trống, rồi xoay L phẩy"], segs: [{ a: "U" }, { a: "F" }, { a: "U" }, { a: "L'" }] },
      { badge: 'Bước 1/7', title: 'Dấu cộng trắng', step: 1, mask: 'cross', setup: 'L2 B2 R2 F2 U',
        cap: 'Giờ biến bông hoa thành dấu cộng.',
        segs: [
          { a: "U'", cap: 'Xoay mặt trên cho tới khi màu còn lại của một cánh hoa trùng với tâm bên dưới nó.', note: 'Xoay U cho màu cạnh TRÙNG màu tâm' },
          { a: 'F2', cap: 'Trùng rồi thì xoay mặt đó hai lần, cánh hoa sẽ chạy xuống đáy.', note: 'Trùng rồi → xoay mặt đó 2 lần' },
          { a: 'R2 B2 L2', cap: 'Làm tương tự với ba cánh còn lại.', note: 'Lặp lại cho 3 cánh còn lại' }] },
      { badge: 'Bước 1/7', title: 'Dấu cộng trắng', step: 1, mask: 'cross',
        cap: 'Lật lên xem mặt dưới: một dấu cộng trắng, và màu các cạnh khớp với tâm bên cạnh. Xong bước một!',
        notes: ['Dấu cộng trắng ✓', 'Cạnh khớp màu tâm ✓'], segs: [{ a: 'x2' }, { a: 'x2' }] },
      // Step 2
      { badge: 'Bước 2/7', title: '4 góc trắng', step: 2, mask: 'white', setup: "R U R' U2 L' U' L F' U2 F",
        cap: 'Bước hai: đặt bốn góc trắng. Giữ dấu cộng trắng ở dưới đáy. Giờ ta để ý thêm các góc có màu trắng.',
        notes: ['Để ý thêm: các GÓC có màu trắng'], segs: [] },
      { badge: 'Bước 2/7', title: '4 góc trắng: tìm chỗ của góc', step: 2, mask: 'white', setup: "R U R' U2 L' U' L F' U2 F",
        cap: 'Chỗ của mỗi góc trắng nằm giữa hai tâm có cùng hai màu với nó. Nhìn hai màu bên hông của góc (ngoài trắng), tìm hai tâm có màu đó: chỗ của góc nằm dưới đáy, giữa hai tâm ấy. Ví dụ góc trắng-xanh lá-cam có chỗ giữa tâm xanh lá và tâm cam. Xoay cả khối (y) cho chỗ đó ở trước bên phải, rồi xoay mặt trên U đưa góc lên ngay trên chỗ đó.',
        notes: ['Chỗ của góc = giữa 2 tâm cùng màu với 2 màu bên hông của góc', 'Xoay cả khối (y) cho chỗ đó ở TRƯỚC-PHẢI, dưới đáy', 'Xoay U đưa góc lên TRÊN chỗ đó'], segs: [] },
      { badge: 'Bước 2/7', title: '4 góc trắng', step: 2, mask: 'white',
        cap: 'Tìm một góc trắng ở tầng trên.',
        segs: [
          { a: 'U2', cap: 'Xoay mặt trên để đưa nó tới góc trước bên phải, ngay phía trên chỗ của nó.', note: 'Đưa góc tới TRƯỚC-PHẢI, tầng trên' },
          { a: "R U R' U'", n: 1, cap: 'Rồi lặp lại công thức quan trọng nhất bài: R, U, R phẩy, U phẩy, cho đến khi góc vào đúng chỗ. Ở đây màu trắng nhìn sang phải, nên chỉ cần làm một lần.', note: 'Trắng nhìn sang PHẢI → 1 lần' }] },
      { badge: 'Bước 2/7', title: '4 góc trắng', step: 2, mask: 'white',
        cap: 'Góc này có màu trắng nhìn về phía trước: cần làm năm lần.',
        segs: [{ a: "R U R' U'", n: 5, note: 'Trắng nhìn ra TRƯỚC → 5 lần' }] },
      { badge: 'Bước 2/7', title: '4 góc trắng', step: 2, mask: 'white',
        cap: 'Góc này màu trắng nhìn lên trên: cần ba lần. Mẹo nhỏ: nếu góc trắng bị kẹt ở dưới đáy nhưng sai chỗ, đưa nó về trước bên phải và làm công thức một lần để đẩy nó lên.',
        notes: ['Mẹo: góc kẹt sai ở dưới? → làm 1 lần để đẩy nó lên'],
        segs: [{ a: "U'" }, { a: "R U R' U'", n: 3, note: 'Trắng nhìn LÊN TRÊN → 3 lần' }] },
      { badge: 'Bước 2/7', title: '4 góc trắng: góc bị kẹt', step: 2, mask: 'white',
        cap: 'Nếu một góc trắng đang nằm ở tầng dưới nhưng sai chỗ hoặc màu trắng không hướng xuống, xoay cả khối đưa nó tới trước bên phải dưới đáy, làm công thức R, U, R phẩy, U phẩy một lần để đẩy nó lên tầng trên, rồi lắp lại như bình thường.',
        notes: ['Góc trắng kẹt ở đáy, sai chỗ hoặc trắng không hướng xuống', 'Đưa nó tới TRƯỚC-PHẢI, dưới đáy', 'Làm 1 lần để đẩy lên, rồi lắp lại'], segs: [{ a: "R U R' U'", n: 1 }] },
      { badge: 'Bước 2/7', title: '4 góc trắng', step: 2, mask: 'layer1',
        cap: 'Lật lên xem: mặt trắng đã hoàn chỉnh, và tầng một xung quanh cũng khớp màu. Xong bước hai!',
        notes: ['Mặt trắng ✓', 'Tầng 1 ✓'], segs: [{ a: 'x2' }, { a: 'x2' }] },
      // Step 3
      { badge: 'Bước 3/7', title: 'Tầng giữa', step: 3, mask: 'f2l', setup: "F' U' F U R U R' U' U",
        cap: 'Bước ba: hoàn thành tầng giữa. Ta để ý các cạnh không có màu vàng ở tầng trên.',
        notes: ['Tìm cạnh KHÔNG có màu vàng ở tầng trên'], segs: [] },
      { badge: 'Bước 3/7', title: 'Tầng giữa: sang phải', step: 3, mask: 'f2l',
        cap: 'Tìm một cạnh như vậy ở tầng trên.',
        segs: [
          { a: "U'", cap: 'Xoay mặt trên cho màu phía trước của nó khớp với tâm, tạo thành chữ T ngược.', note: 'Chữ T ngược: màu trước khớp tâm' },
          { a: "U R U' R' U' F' U F", cap: 'Màu trên của cạnh này trùng với tâm bên phải, nên ta đưa nó sang phải bằng công thức: U, R, U phẩy, R phẩy, U phẩy, F phẩy, U, F.', note: 'Màu trên trùng tâm PHẢI → công thức sang phải' }] },
      { badge: 'Bước 3/7', title: 'Tầng giữa: sang trái', step: 3, mask: 'f2l',
        cap: 'Cạnh tiếp theo có màu trên trùng tâm bên trái.',
        segs: [
          { a: 'U', note: 'Chữ T ngược: màu trước khớp tâm' },
          { a: "U' L' U L U F U' F'", cap: 'Dùng công thức sang trái, đối xứng với cái vừa rồi: U phẩy, L phẩy, U, L, U, F, U phẩy, F phẩy.', note: 'Màu trên trùng tâm TRÁI → công thức sang trái' }] },
      { badge: 'Bước 3/7', title: 'Tầng giữa: cạnh bị kẹt', step: 3, mask: 'all',
        cap: 'Nếu một cạnh đã nằm ở tầng giữa nhưng sai chỗ hoặc bị lật, và trên mặt trên không còn cạnh nào để làm, đặt cạnh kẹt đó ở trước bên phải, rồi làm công thức sang phải một lần để đẩy nó lên tầng trên. Sau đó làm lại như bình thường.',
        notes: ['Cạnh kẹt sai ở tầng giữa', 'Đặt nó ở TRƯỚC-PHẢI', 'Làm công thức sang phải 1 lần để đẩy lên'], segs: [{ a: "U R U' R' U' F' U F" }] },
      { badge: 'Bước 3/7', title: 'Tầng giữa', step: 3, mask: 'f2l',
        cap: 'Xoay khối ra sau và làm tương tự cho hai cạnh còn lại. Nếu một cạnh bị kẹt sai ở tầng giữa, cứ làm một công thức bất kỳ để đẩy nó lên trên rồi làm lại.',
        notes: ['Tầng 1 + tầng 2 ✓', 'Mẹo: cạnh kẹt sai → làm 1 công thức để đẩy lên'], segs: [{ a: 'y2' }, { a: 'y2' }] },
      // Step 4
      { badge: 'Bước 4/7', title: 'Dấu cộng vàng', step: 4, mask: 'yTop',
        cap: 'Ba bước cuối dành cho mặt vàng. Bước bốn: làm dấu cộng vàng. Chỉ nhìn các cạnh vàng trên mặt trên. Bạn sẽ gặp một trong ba hình: một chấm, chữ L, hoặc gạch ngang.',
        notes: ['Chấm → chữ L → gạch ngang → dấu cộng'],
        segs: [
          { a: SUNE_FLIP, cap: 'Công thức là: F, R, U, R phẩy, U phẩy, F phẩy. Đang là một chấm thì làm một lần, ta được chữ L.', note: 'CHẤM → làm 1 lần' },
          { a: 'U2', cap: 'Với chữ L, xoay mặt trên để chữ L nằm ở góc trên bên trái, như kim đồng hồ chỉ chín giờ và mười hai giờ.', note: 'Chữ L: đặt ở 9 giờ và 12 giờ' },
          { a: SUNE_FLIP, cap: 'Làm công thức, ta được gạch ngang.', note: 'Chữ L → làm 1 lần' },
          { a: SUNE_FLIP, cap: 'Gạch ngang thì giữ nằm ngang, làm công thức thêm lần nữa. Dấu cộng vàng đã xuất hiện!', note: 'GẠCH NGANG (nằm ngang) → làm 1 lần' }] },
      // Step 5
      { badge: 'Bước 5/7', title: 'Khớp cạnh vàng', step: 5, mask: 'yTopE',
        cap: 'Bước năm: khớp màu các cạnh vàng với tâm.',
        segs: [
          { a: 'U', cap: 'Xoay mặt trên cho tới khi có hai cạnh khớp màu với tâm bên dưới. Cầm sao cho hai cạnh đúng nằm phía sau và bên phải.', note: '2 cạnh khớp: ở SAU và PHẢI' },
          { a: "R U R' U R U2 R'", cap: 'Làm công thức: R, U, R phẩy, U, R, U hai, R phẩy.', note: '2 cạnh đúng ở SAU + PHẢI' },
          { a: 'U', cap: 'Rồi xoay U một lần. Nếu hai cạnh đúng nằm đối diện nhau, cứ làm công thức một lần rồi kiểm tra lại.', note: '4 cạnh khớp ✓' }] },
      // Step 6
      { badge: 'Bước 6/7', title: 'Góc vàng về đúng chỗ', step: 6, mask: 'all',
        cap: 'Bước sáu: đưa các góc vàng về đúng chỗ. Góc đúng chỗ là khi ba màu của nó trùng với ba tâm xung quanh, chưa cần đúng hướng.',
        notes: ['Góc ĐÚNG CHỖ: 3 màu trùng 3 tâm (chưa cần đúng hướng)', 'Không có góc nào đúng → làm công thức 1 lần ở đâu cũng được'],
        segs: [{ a: "U R U' L' U R' U' L", n: 2, cap: 'Tìm một góc như vậy và đặt ở trước bên phải. Làm công thức: U, R, U phẩy, L phẩy, U, R phẩy, U phẩy, L. Ba góc còn lại sẽ đổi chỗ vòng quanh. Chưa xong thì làm thêm một lần nữa.', note: '3 góc còn lại đổi chỗ vòng quanh' }] },
      { badge: 'Bước 6/7', title: 'Không có góc nào đúng chỗ', step: 6, mask: 'all',
        cap: 'Có lúc nhìn khắp mặt trên mà không có góc nào đúng chỗ. Đừng lo.',
        notes: ['Không có góc đúng → làm 1 lần ở đâu cũng được', 'Sẽ có 1 góc đúng → đặt nó ở TRƯỚC-PHẢI → làm tiếp'],
        segs: [
          { a: "U R U' L' U R' U' L", cap: 'Cứ làm công thức một lần ở vị trí nào cũng được. Sau đó sẽ có đúng một góc về đúng chỗ.', note: 'Không có góc đúng → làm 1 lần' },
          { a: 'y', cap: 'Xoay cả khối để góc đúng đó nằm ở trước bên phải.', note: 'Đặt góc đúng ở TRƯỚC-PHẢI' },
          { a: "U R U' L' U R' U' L", cap: 'Rồi làm công thức như bình thường. Xong bước sáu!', note: '3 góc còn lại đổi chỗ vòng quanh' },
          { a: "y'", note: 'Cầm khối lại như lúc đầu' }] },
      // Step 7
      { badge: 'Bước 7/7', title: 'Xoay góc vàng', step: 7, mask: 'all',
        cap: 'Bước cuối: xoay góc vàng. Mặt vàng ở trên, góc chưa đúng ở trước bên phải.',
        segs: [
          { a: "R' D' R D", n: 4, cap: 'Lặp lại: R phẩy, D phẩy, R, D, cho tới khi màu vàng của góc đó hướng lên trên. Lúc này phía dưới trông như bị phá hỏng. Đừng lo, hoàn toàn bình thường!', note: 'Lặp tới khi màu vàng hướng LÊN' },
          { a: 'U', cap: 'Chỉ xoay mặt trên để đưa góc tiếp theo về trước bên phải, rồi lặp tiếp. Tuyệt đối không xoay cả khối.', note: 'Chỉ xoay U! KHÔNG xoay cả khối' },
          { a: "R' D' R D", n: 2, note: 'Lặp tới khi màu vàng hướng LÊN' },
          { a: "U'", cap: 'Khi mọi góc vàng đã hướng lên, tầng dưới tự lành lại. Xoay mặt trên một chút, và... hoàn thành!', note: 'Tầng dưới tự lành lại!' }] },
      { badge: 'Bạn đã làm được!', title: 'Tóm tắt 7 bước', step: 8, mask: 'all', summary: true,
        cap: 'Chúc mừng, bạn vừa giải xong khối Rubik! Lần đầu có thể mất mười lăm phút, nhưng luyện vài hôm, bạn sẽ giải dưới hai phút.',
        segs: [{ a: 'y', n: 4 }] },
    ],
    summary: [['Dấu cộng trắng', 'bông hoa → xoay 2 lần'], ['4 góc trắng', "R U R' U'"], ['Tầng giữa', "U R U' R' U' F' U F"],
      ['Dấu cộng vàng', "F R U R' U' F'"], ['Khớp cạnh vàng', "R U R' U R U2 R' U"], ['Góc vàng đúng chỗ', "U R U' L' U R' U' L"], ['Xoay góc vàng', "R' D' R D"]],
  },

  2: {
    name: 'Rubik 2x2',
    steps: ['Mặt trắng', 'Góc vàng về đúng chỗ', 'Xoay góc vàng'],
    scenes: [
      { badge: 'Dễ nhất', title: 'Giải Rubik 2x2 chỉ với 3 bước', step: 0, mask: 'all', setup: "R U' F2 R' U F' R2 U' F",
        cap: 'Rubik hai nhân hai chỉ có tám góc. Tin vui: nó dùng đúng các công thức của khối ba nhân ba, và chỉ cần ba bước.',
        segs: [{ a: "F' U R2 F U' R F2 U R'", fast: true, note: 'Xem kết quả trước nhé!' }] },
      { badge: 'Làm quen', title: 'Không có tâm', step: 0, mask: 'all',
        cap: 'Khối hai nhân hai không có tâm, nên ta không có màu chuẩn cố định. Thay vào đó, các góc phải khớp màu với nhau.',
        notes: ['8 GÓC, mỗi góc 3 màu', 'Không có tâm → khớp màu giữa các góc'], segs: [{ a: 'y', n: 4 }] },
      { badge: 'Đọc công thức', title: 'R, U, L, D', step: 0, mask: 'all',
        cap: 'Cách đọc công thức giống hệt ba nhân ba. R đẩy mặt phải lên, R phẩy kéo xuống. U gạt mặt trên sang trái. L kéo mặt trái xuống. D gạt mặt dưới sang phải.',
        notes: ['Không phẩy = thuận kim đồng hồ', "Có phẩy (') = ngược lại"], segs: [{ a: "R R' U U' L L' D D'" }] },
      ...layer1Scenes(true),
      { badge: 'Bước 2/3', title: 'Góc vàng về đúng chỗ', step: 2, mask: 'all',
        cap: 'Bước hai: đưa các góc vàng về đúng chỗ. Màu vàng chưa cần hướng lên trên. Mỗi góc ở tầng trên có màu vàng và hai màu khác. Góc đúng chỗ là khi hai màu khác đó giống hai màu tầng dưới ở hai mặt bên cạnh nó, dù chúng đang nằm ở mặt nào.',
        notes: ['Màu vàng CHƯA cần hướng lên', 'Góc đúng chỗ: 2 màu (ngoài vàng) giống 2 màu tầng dưới bên cạnh', 'Có 1 góc đúng → để nó ở TRƯỚC-PHẢI, làm công thức', 'Có 2 góc đúng → BẪY! Xoay U thử vị trí khác', 'Không vị trí nào có đúng 1 góc → làm công thức 1 lần ở đâu cũng được, rồi tìm lại'],
        segs: [
          { a: 'U', cap: 'Chú ý: ở đây đang có hai góc đúng chỗ, bên trái. Với khối hai nhân hai, hai góc đúng là cái bẫy: làm công thức sẽ lặp mãi không xong. Hãy xoay mặt trên, thử từng vị trí, tới khi có đúng một góc đúng chỗ.', note: '2 góc đúng = BẪY → xoay U tìm vị trí khác' },
          { a: "U R U' L' U R' U' L", cap: 'Giờ chỉ còn một góc đúng, nằm ở trước bên phải. Làm công thức: U, R, U phẩy, L phẩy, U, R phẩy, U phẩy, L. Ba góc còn lại đổi chỗ vòng quanh, và cả bốn góc đã đúng chỗ.', note: 'Đúng 1 góc, ở TRƯỚC-PHẢI → công thức' }] },
      { badge: 'Bước 2/3', title: 'Góc vàng về đúng chỗ', step: 2, mask: 'all',
        cap: 'Một lần chưa xong thì giữ nguyên, không xoay gì, làm thêm lần nữa. Góc đúng ở trước bên phải luôn đứng yên, ba góc kia xoay vòng.',
        notes: ['Góc TRƯỚC-PHẢI đứng yên, 3 góc kia xoay vòng', 'Chưa xong → làm thêm 1 lần'],
        segs: [{ a: "U R U' L' U R' U' L", n: 2, note: '3 góc còn lại đổi chỗ vòng quanh' }] },
      { badge: 'Bước 3/3', title: 'Xoay góc vàng', step: 3, mask: 'all',
        cap: 'Bước cuối: xoay góc vàng, giống hệt bước bảy của ba nhân ba.',
        segs: [
          { a: "R' D' R D", n: 2, cap: 'Góc chưa đúng ở trước bên phải. Lặp lại R phẩy, D phẩy, R, D cho tới khi màu vàng hướng lên.', note: 'Lặp tới khi màu vàng hướng LÊN' },
          { a: 'U', cap: 'Chỉ xoay mặt trên để đưa góc tiếp theo tới trước bên phải. Không xoay cả khối.', note: 'Chỉ xoay U!' },
          { a: "R' D' R D", n: 4, note: 'Lặp tới khi màu vàng hướng LÊN' },
          { a: "U'", cap: 'Tầng dưới tự lành lại. Xoay mặt trên cho khớp, và hoàn thành!', note: 'Hoàn thành!' }] },
      { badge: 'Bạn đã làm được!', title: 'Tóm tắt 3 bước', step: 4, mask: 'all', summary: true,
        cap: 'Chúc mừng! Giải được hai nhân hai rồi thì ba nhân ba chỉ cần học thêm bốn bước nữa.', segs: [{ a: 'y', n: 4 }] },
    ],
    summary: [['Mặt trắng', "R U R' U'"], ['Góc vàng đúng chỗ', "U R U' L' U R' U' L"], ['Xoay góc vàng', "R' D' R D"]],
  },

  4: {
    name: 'Rubik 4x4',
    steps: ['Ghép tâm', 'Ghép cạnh đôi', 'Giải như 3x3', 'Lỗi lật cạnh', 'Lỗi đổi cạnh'],
    scenes: [
      { badge: 'Biến 4x4 thành 3x3', title: 'Giải Rubik 4x4', step: 0, mask: 'all', setup: "Rw U2 R' F u2 L B2 r' U Fw2 D' R2 F' U2",
        cap: 'Rubik bốn nhân bốn trông khó, nhưng cách giải rất gọn: biến nó thành một khối ba nhân ba lớn, rồi giải bằng bảy bước bạn đã học.',
        segs: [{ a: "U2 F R2 D Fw2 U' r B2 L' u2 F' R U2 Rw'", fast: true, note: 'Xem kết quả trước nhé!' }] },
      { badge: 'Làm quen', title: 'Tâm 2x2', step: 0, mask: 'ctr',
        cap: 'Mỗi mặt có bốn mảnh tâm, và chúng di chuyển được. Ghép đủ bốn mảnh cùng màu, ta được một tâm lớn.',
        notes: ['TÂM: 4 mảnh mỗi mặt (24 mảnh)'], segs: [] },
      { badge: 'Làm quen', title: 'Cạnh đôi', step: 0, mask: 'edg',
        cap: 'Mỗi cạnh gồm hai nửa giống hệt nhau. Ghép hai nửa lại, ta được một cạnh như khối ba nhân ba.',
        notes: ['CẠNH ĐÔI: 2 nửa (24 mảnh)', 'GÓC: 8 mảnh như 3x3'], segs: [] },
      { badge: 'Đọc công thức', title: 'Chữ w và chữ thường', step: 0, mask: 'all',
        cap: 'Hai ký hiệu mới. R w nghĩa là xoay hai lớp bên phải cùng lúc. R chữ thường nghĩa là chỉ xoay lớp bên trong.',
        notes: ['Rw = 2 lớp phải', 'r = chỉ lớp trong bên phải', 'Uw = 2 lớp trên'], segs: [{ a: "Rw Rw' r r' Uw Uw'" }] },
      // Step 1 centers
      { badge: 'Bước 1/5', title: 'Ghép tâm', step: 1, mask: 'ctr', setup: "Rw U2 R' F u2 L B2 r' U Fw2 D' R2 F' U2",
        cap: 'Bước một: ghép tâm. Bắt đầu với tâm trắng, rồi tâm vàng ở mặt đối diện. Chỉ để ý các mảnh tâm.',
        notes: ['Thứ tự: trắng → vàng → 4 mặt bên'], segs: [] },
      ...centreScenes('Bước 1/5', 1, 'Ghép tâm', 'ctr'),
      { badge: 'Bước 1/5', title: 'Ghép tâm', step: 1, mask: 'ctr',
        cap: 'Bốn tâm còn lại phải đúng thứ tự màu quanh khối: xanh lá, cam, xanh dương, đỏ. Nếu sai thứ tự, khối sẽ không giải được.',
        notes: ['Quanh khối: xanh lá → cam → xanh dương → đỏ'], segs: [{ a: 'y', n: 4 }] },
      // Step 2 edges
      { badge: 'Bước 2/5', title: 'Ghép cạnh đôi', step: 2, mask: 'noCor',
        cap: 'Bước hai: ghép cạnh đôi. Đặt hai nửa của cùng một cạnh ở trước bên trái và trước bên phải, tầng giữa.',
        notes: ['Hai nửa: TRƯỚC-TRÁI và TRƯỚC-PHẢI'],
        segs: [
          { a: "Uw'", cap: 'Xoay U w phẩy: hai nửa ghép lại ở trước bên phải.', note: 'Hai nửa ghép lại!' },
          { a: "R U' R' F R' F' R", cap: 'Đưa cạnh vừa ghép lên trên, đổi bằng một cạnh chưa ghép: R, U phẩy, R phẩy, F, R phẩy, F phẩy, R.', note: 'Cất cạnh đã ghép lên trên' },
          { a: 'Uw', cap: 'Rồi xoay U w để trả các tâm về chỗ cũ. Lặp lại cho tới khi đủ mười hai cạnh.', note: 'Trả tâm về' }] },
      // Step 3
      { badge: 'Bước 3/5', title: 'Giải như 3x3', step: 3, mask: 'all', setup: "R U F' L D2 B' U2 R2 F D'",
        cap: 'Bước ba: giờ coi mỗi khối tâm là một tâm, mỗi cạnh đôi là một cạnh, và giải bằng bảy bước của ba nhân ba. Chỉ dùng các lớp ngoài cùng.',
        notes: ['Chỉ xoay lớp ngoài: R U F L D B', 'Dùng đúng 7 bước của 3x3'],
        segs: [{ a: "D F' R2 U2 B D2 L' F U' R'", fast: true }] },
      // Step 4 OLL parity
      { badge: 'Bước 4/5', title: 'Lỗi lật cạnh', step: 4, mask: 'yTop',
        cap: 'Hai lỗi chỉ có ở bốn nhân bốn. Lỗi thứ nhất xuất hiện ở bước dấu cộng vàng: số cạnh vàng hướng lên là số lẻ, một hoặc ba. Đặt một cạnh bị lật, tức là màu vàng không hướng lên, ở phía trước rồi làm công thức dài này. Sau đó làm tiếp bước dấu cộng vàng như ba nhân ba.',
        notes: ['Khi nào: số cạnh vàng hướng lên LẺ (1 hoặc 3)', 'Đặt 1 cạnh bị lật ở PHÍA TRƯỚC', 'Xong → làm tiếp dấu cộng vàng', 'r, l = chỉ lớp trong'],
        segs: [{ a: "r2 B2 U2 l U2 r' U2 r U2 F2 r F2 l' B2 r2", note: 'Cạnh đã được lật lại' }] },
      // Step 5 PLL parity
      { badge: 'Bước 5/5', title: 'Lỗi đổi cạnh', step: 5, mask: 'all',
        cap: 'Lỗi thứ hai xuất hiện ở bước sáu: mặt trên có hai góc đúng chỗ, và công thức đổi góc làm mãi không xong. Gặp trường hợp này, đừng làm công thức góc nữa.',
        notes: ['Khi nào: Bước 6 có 2 góc đúng chỗ', 'Làm công thức đổi cạnh, rồi làm lại Bước 5 và 6', 'u = chỉ lớp trong bên trên'],
        segs: [
          { a: "r2 U2 r2 Uw2 r2 u2", cap: 'Làm công thức đổi cạnh ở vị trí nào cũng được: r hai, U hai, r hai, U w hai, r hai, u hai. Hai cạnh sẽ đổi chỗ cho nhau.', note: '2 góc đúng → công thức đổi cạnh' },
          { a: "R U R' U R U2 R' U2 y R U R' U R U2 R' U", cap: 'Giờ làm lại bước năm để khớp các cạnh vàng.', note: 'Làm lại Bước 5' },
          { a: "U R U' L' U R' U' L", n: 2, cap: 'Rồi làm lại bước sáu. Lần này các góc về đúng chỗ bình thường.', note: 'Làm lại Bước 6' },
          { a: "R' D' R D", n: 2, cap: 'Cuối cùng là bước bảy: xoay góc vàng như ba nhân ba.', note: 'Bước 7 như 3x3' },
          { a: 'U' }, { a: "R' D' R D", n: 2 }, { a: 'U2' }, { a: "R' D' R D", n: 2 }, { a: 'U' }, { a: "y'", note: 'Hoàn thành!' }] },
      { badge: 'Bạn đã làm được!', title: 'Tóm tắt 4x4', step: 6, mask: 'all', summary: true,
        cap: 'Chúc mừng! Bốn nhân bốn chỉ là ghép tâm, ghép cạnh, giải như ba nhân ba, và nhớ hai công thức sửa lỗi.', segs: [{ a: 'y', n: 4 }] },
    ],
    summary: [['Ghép tâm', "r U r'"], ['Ghép cạnh đôi', "Uw' R U' R' F R' F' R Uw"], ['Giải như 3x3', '7 bước'],
      ['Lỗi lật cạnh (số cạnh vàng lẻ)', "r2 B2 U2 l U2 r' U2 r U2 F2 r F2 l' B2 r2"], ['Lỗi đổi cạnh (Bước 6 có 2 góc đúng)', "r2 U2 r2 Uw2 r2 u2"]],
  },
};


// ================= Các cách giải thêm =================
const SC2 = "R U' F2 R' U F' R2 U' F", SC2_SOL = "F' U R2 F U' R F2 U R'";
const SUNE = "R U R' U R U2 R'", APERM = "R' F R' B2 R F' R' B2 R2";
const TPERM = "R U R' U' R' F R2 U' R' U' R U R' F'", YPERM = "F R U' R' U' R U R' F' R U R' U' R' F R F'";
const low = r => r.replace(/\S+/g, w => w.length > 1 && w === w.toUpperCase() && w !== w.toLowerCase() ? w.toLowerCase() : w);
const CASE_RES = { 'Mặt vàng': 'Cả mặt trên thành màu vàng.', 'Hoán đổi': 'Hai tầng về đúng chỗ, khối hoàn thành.', 'Cạnh': 'Các cạnh về đúng chỗ, khối hoàn thành.' };
function caseScene(badge, step, title, alg, cap, notes, mask) {
  const kind = Object.keys(CASE_RES).find(k => title.startsWith(k));
  const see = notes.find(n => !/^(Đèn pha =|Không có đèn pha =|Chỉ nhìn|Rw =)/.test(n)) || '';
  return { badge, title, step, mask: mask || 'all', cap: 'Trường hợp ' + title.split(': ')[1] + '.', notes,
    segs: [{ a: alg, t: 'Nhận ra trường hợp, cầm đúng hướng, làm công thức', see: see.replace(/^Nhận biết: /, ''), act: 'Cầm khối đúng như hình, rồi làm [[ALG]].', res: CASE_RES[kind] || 'Xong trường hợp này.' }] };
}


const M2_TANG = {
  name: 'Rubik 2x2', method: 'Theo tầng',
  steps: ['Mặt trắng + tầng 1', 'Mặt vàng', 'Kết thúc'],
  scenes: [
    { badge: 'Cách theo tầng', title: 'Rubik 2x2 theo tầng: 3 bước', step: 0, mask: 'all', setup: SC2,
      cap: 'Cách theo tầng: làm mặt trắng và tầng một, rồi làm cả mặt vàng, cuối cùng đổi chỗ các góc. Chỉ cần ba công thức.',
      notes: ['1. Mặt trắng + tầng 1', '2. Mặt vàng', '3. Kết thúc'],
      segs: [{ a: SC2_SOL, fast: true, note: 'Xem kết quả trước nhé!' }] },
    ...layer1Scenes(true),
    { badge: 'Bước 2/3', title: 'Mặt vàng', step: 2, mask: 'yTop',
      cap: 'Bước hai: làm cả mặt trên thành màu vàng, chỉ với một công thức: R, U, R phẩy, U, R, U hai, R phẩy.',
      notes: ['Có 1 góc vàng hướng lên → đặt nó ở TRƯỚC-TRÁI', 'Không có, hoặc có 2 góc lên → xoay U cho góc trước-trái có màu vàng nhìn sang TRÁI', 'Làm công thức, lặp lại tới khi mặt trên vàng hết'],
      segs: [
        { a: 'U', cap: 'Ở đây chưa có góc nào hướng lên. Xoay mặt trên cho góc trước bên trái có màu vàng nhìn sang trái.', note: 'Góc trước-trái: vàng nhìn sang TRÁI' },
        { a: SUNE, cap: 'Làm công thức.', note: 'Làm công thức' },
        { a: "U'", cap: 'Giờ có đúng một góc vàng hướng lên. Đặt nó ở trước bên trái.', note: '1 góc lên → đặt ở TRƯỚC-TRÁI' },
        { a: SUNE, cap: 'Làm công thức thêm lần nữa, và cả mặt trên đã vàng.', note: 'Mặt vàng ✓' }] },
    { badge: 'Bước 3/3', title: 'Kết thúc: đổi chỗ góc', step: 3, mask: 'all',
      cap: 'Bước cuối: đổi chỗ các góc tầng trên. Tìm "đèn pha": hai góc cạnh nhau có cùng màu ở một mặt bên. Công thức: R phẩy, F, R phẩy, B hai, R, F phẩy, R phẩy, B hai, R hai.',
      notes: ['Có đèn pha (góc LIỀN KỀ bị đổi) → đặt đèn pha ở PHÍA SAU, làm 1 lần', 'Không có đèn pha (góc CHÉO bị đổi) → làm 1 lần ở đâu cũng được, rồi tìm đèn pha', 'Xong thì xoay U cho khớp'],
      segs: [
        { a: APERM, cap: 'Ở đây không có đèn pha nào: hai góc chéo nhau bị đổi chỗ. Cứ làm công thức một lần.', note: 'Không đèn pha → làm 1 lần' },
        { a: 'U', cap: 'Giờ đã có đèn pha. Xoay mặt trên để đèn pha nằm ở phía sau.', note: 'Đèn pha ở PHÍA SAU' },
        { a: APERM, cap: 'Làm công thức lần nữa.', note: 'Làm công thức' },
        { a: "U'", cap: 'Xoay mặt trên cho khớp, và hoàn thành!', note: 'Hoàn thành!' }] },
    { badge: 'Bạn đã làm được!', title: 'Tóm tắt cách theo tầng', step: 4, mask: 'all', summary: true,
      cap: 'Chúc mừng! Cách theo tầng chỉ cần ba công thức, và nhanh hơn hẳn cách cơ bản.', segs: [{ a: 'y', n: 4 }] },
  ],
  summary: [['Mặt trắng + tầng 1', "R U R' U'"], ['Mặt vàng', SUNE], ['Kết thúc (đèn pha ở sau)', APERM]],
};

const OLL2 = [
  ['Sune', SUNE, '1 góc vàng hướng lên ở TRƯỚC-TRÁI. Góc trước-phải: vàng nhìn ra TRƯỚC.'],
  ['Antisune', "R U2 R' U' R U' R'", '1 góc vàng hướng lên ở SAU-PHẢI. Góc trước-trái: vàng nhìn ra TRƯỚC.'],
  ['H', "R2 U2 R U2 R2", 'Không góc nào lên. 2 vàng nhìn ra TRƯỚC, 2 vàng nhìn ra SAU.'],
  ['Pi', "F R U R' U' R U R' U' F'", 'Không góc nào lên. 2 vàng nhìn sang TRÁI.'],
  ['U', "F R U R' U' F'", '2 góc lên ở bên PHẢI. 2 vàng còn lại nhìn sang TRÁI.'],
  ['T', "R U R' U' R' F R F'", '2 góc lên ở bên PHẢI. Trước-trái nhìn ra TRƯỚC, sau-trái nhìn ra SAU.'],
  ['L', "F R U' R' U' R U R' F'", '2 góc lên CHÉO nhau (trước-phải, sau-trái). Trước-trái nhìn ra TRƯỚC.'],
];
const PBL2 = [
  ['Liền kề / Liền kề', "R2 U' B2 U2 R2 U' R2", 'Cả hai tầng có đèn pha. Đặt đèn pha tầng trên và tầng dưới cùng ở PHÍA TRƯỚC.'],
  ['Chéo / Chéo', "R2 F2 R2", 'Cả hai tầng không có đèn pha (đổi chéo). Cầm thế nào cũng được.'],
  ['Liền kề trên / Chéo dưới', "R U' R F2 R' U R'", 'Tầng trên có đèn pha: đặt ở PHÍA TRƯỚC. Tầng dưới đổi chéo.'],
  ['Chéo trên / Liền kề dưới', "x2 R U' R F2 R' U R' x2", 'Tầng trên đổi chéo, tầng dưới có đèn pha ở PHÍA SAU. Lật khối (x2) rồi làm như trường hợp trên.'],
  ['Chỉ tầng trên liền kề', TPERM, 'Tầng dưới đã đúng. Tầng trên có đèn pha: đặt ở bên TRÁI.'],
  ['Chỉ tầng trên chéo', YPERM, 'Tầng dưới đã đúng. Tầng trên đổi chéo.'],
  ['Chỉ tầng dưới liền kề', "x2 " + TPERM + " x2", 'Tầng trên đã đúng. Đèn pha tầng dưới ở bên TRÁI. Lật khối (x2), làm như tầng trên.'],
  ['Chỉ tầng dưới chéo', "x2 " + YPERM + " x2", 'Tầng trên đã đúng, tầng dưới đổi chéo. Lật khối (x2), làm như tầng trên.'],
];
const M2_ORTEGA = {
  name: 'Rubik 2x2', method: 'Ortega',
  steps: ['Mặt trắng', 'Mặt vàng (7 trường hợp)', 'Hoán đổi 2 tầng'],
  scenes: [
    { badge: 'Cách Ortega', title: 'Rubik 2x2 nhanh: Ortega', step: 0, mask: 'all', setup: SC2,
      cap: 'Ortega là cách người chơi nhanh hay dùng: chỉ ba bước, mỗi bước một công thức theo trường hợp. Phải nhớ nhiều công thức hơn, nhưng giải chỉ khoảng hai mươi đến ba mươi nước.',
      notes: ['1. Mặt trắng (không cần khớp bên hông)', '2. Mặt vàng: 7 trường hợp', '3. Hoán đổi 2 tầng: góc liền kề hoặc chéo'],
      segs: [{ a: SC2_SOL, fast: true, note: 'Xem kết quả trước nhé!' }] },
    ...layer1Scenes(false),
    ...OLL2.map(([n, a, r]) => caseScene('Bước 2/3', 2, 'Mặt vàng: ' + n, a,
      'Trường hợp ' + n + '. ' + low(r), ['Nhận biết: ' + r, 'Chỉ nhìn màu VÀNG của 4 góc trên'], 'yTop')),
    ...PBL2.map(([n, a, r]) => caseScene('Bước 3/3', 3, 'Hoán đổi: ' + n, a,
      'Trường hợp ' + n + '. ' + low(r), ['Đèn pha = 2 góc cạnh nhau cùng màu ở một mặt bên = đổi LIỀN KỀ', 'Không có đèn pha = đổi CHÉO', r])),
    { badge: 'Bạn đã làm được!', title: 'Tóm tắt Ortega', step: 4, mask: 'all', summary: true,
      cap: 'Chúc mừng! Học dần từng trường hợp, mỗi ngày vài cái. Khi nhớ hết, bạn sẽ giải 2x2 chỉ trong vài giây.', segs: [{ a: 'y', n: 4 }] },
  ],
  summary: OLL2.map(([n, a]) => ['Mặt vàng ' + n, a]).concat(PBL2.map(([n, a]) => [n, a])),
};

const OLL3 = [
  ['Sune', SUNE, '1 góc vàng hướng lên ở TRƯỚC-TRÁI. Góc trước-phải: vàng nhìn ra TRƯỚC.'],
  ['Antisune', "R U2 R' U' R U' R'", '1 góc vàng hướng lên ở SAU-PHẢI. Góc trước-trái: vàng nhìn ra TRƯỚC.'],
  ['H', "F R U R' U' R U R' U' R U R' U' F'", 'Không góc nào lên. 2 vàng nhìn ra TRƯỚC, 2 vàng nhìn ra SAU.'],
  ['Pi', "R U2 R2 U' R2 U' R2 U2 R", 'Không góc nào lên. 2 vàng nhìn sang TRÁI.'],
  ['U', "R2 D R' U2 R D' R' U2 R'", '2 góc lên ở PHÍA SAU. 2 vàng phía trước nhìn ra TRƯỚC.'],
  ['T', "Rw U R' U' Rw' F R F'", '2 góc lên ở bên PHẢI. Trước-trái nhìn ra TRƯỚC, sau-trái nhìn ra SAU.'],
  ['L', "F' Rw U R' U' Rw' F R", '2 góc lên CHÉO nhau (trước-trái, sau-phải). Trước-phải nhìn ra TRƯỚC.'],
];
const PLLE = [
  ['Ua', "R U' R U R U R U' R' U' R2", 'Có 1 cạnh đúng: đặt nó ở PHÍA SAU. Cạnh phía trước mang màu tâm PHẢI.'],
  ['Ub', "R2 U R U R' U' R' U' R' U R'", 'Có 1 cạnh đúng: đặt nó ở PHÍA SAU. Cạnh phía trước mang màu tâm TRÁI.'],
  ['H', "R2 U2 R U2 R2 U2 R2 U2 R U2 R2", 'Không cạnh nào đúng. Các cạnh đổi với cạnh ĐỐI DIỆN.'],
  ['Z', "R' U' R U' R U R U' R' U R U R2 U' R' U2", 'Không cạnh nào đúng. Các cạnh đổi với cạnh KỀ BÊN: cạnh trước mang màu tâm TRÁI.'],
];
const M3_CFOP = {
  name: 'Rubik 3x3', method: 'CFOP rút gọn',
  steps: ['Hai tầng đầu', 'Cạnh vàng', 'Mặt vàng', 'Góc tầng trên', 'Cạnh tầng trên'],
  scenes: [
    { badge: 'Cách nhanh hơn', title: 'CFOP rút gọn: tầng cuối 4 bước', step: 0, mask: 'all',
      setup: "R U2 F' L D2 B R' U F2 L' D B2 U'",
      cap: 'Đây là bước đầu tiên để giải nhanh. Hai tầng đầu làm như cách cơ bản, còn tầng cuối dùng bốn bước với các công thức theo trường hợp, ngắn hơn nhiều.',
      notes: ['Cần nhớ khoảng 15 công thức', 'Tầng cuối chỉ khoảng 40–50 nước'],
      segs: [{ a: "U B2 D' L F2 U' R B' D2 L' F U2 R'", fast: true, note: 'Xem kết quả trước nhé!' }] },
    { badge: 'Bước 1/5', title: 'Hai tầng đầu', step: 1, mask: 'f2l', setup: "F' U' F U R U R' U' U",
      cap: 'Bước một: làm dấu cộng trắng, bốn góc trắng và tầng giữa, giống hệt bước một đến ba của cách cơ bản. Khi đã quen, bạn có thể học F2L để ghép góc và cạnh cùng lúc.',
      notes: ['Giống bước 1–3 của cách cơ bản', 'Nâng cao sau này: F2L'], segs: [] },
    { badge: 'Bước 2/5', title: 'Cạnh vàng: gạch ngang', step: 2, mask: 'yTop',
      cap: 'Bước hai: dấu cộng vàng. Gạch ngang thì giữ nằm ngang và làm: F, R, U, R phẩy, U phẩy, F phẩy.',
      notes: ['GẠCH NGANG nằm ngang → F R U R\' U\' F\''], segs: [{ a: "F R U R' U' F'", note: 'Dấu cộng vàng ✓' }] },
    { badge: 'Bước 2/5', title: 'Cạnh vàng: chữ L', step: 2, mask: 'yTop',
      cap: 'Chữ L thì đặt ở sau bên trái, chín giờ và mười hai giờ, rồi làm: F, U, R, U phẩy, R phẩy, F phẩy. Chỉ một lần là xong.',
      notes: ['CHỮ L ở 9h–12h → F U R U\' R\' F\''], segs: [{ a: "F U R U' R' F'", note: 'Dấu cộng vàng ✓' }] },
    { badge: 'Bước 2/5', title: 'Cạnh vàng: một chấm', step: 2, mask: 'yTop',
      cap: 'Một chấm thì làm công thức gạch ngang một lần, sẽ ra chữ L.',
      notes: ['CHẤM → làm công thức gạch ngang → ra chữ L'],
      segs: [
        { a: "F R U R' U' F'", note: 'Chấm → chữ L' },
        { a: 'U2', cap: 'Đặt chữ L ở sau bên trái.', note: 'Chữ L ở 9h–12h' },
        { a: "F U R U' R' F'", cap: 'Rồi làm công thức chữ L.', note: 'Dấu cộng vàng ✓' }] },
    ...OLL3.map(([n, a, r]) => caseScene('Bước 3/5', 3, 'Mặt vàng: ' + n, a,
      'Trường hợp ' + n + '. ' + low(r), ['Nhận biết: ' + r, 'Chỉ nhìn màu VÀNG của 4 góc trên', 'Rw = 2 lớp phải'], 'yTop')),
    { badge: 'Bước 4/5', title: 'Góc: đổi liền kề', step: 4, mask: 'all',
      cap: 'Bước bốn: đổi chỗ các góc. Nếu có đèn pha, tức hai góc liền kề bị đổi, đặt đèn pha ở bên trái và làm T-perm.',
      notes: ['Có ĐÈN PHA → đặt ở bên TRÁI → T-perm', 'Xong xoay U cho góc khớp tâm'],
      segs: [{ a: TPERM, note: 'Góc đúng chỗ ✓' }] },
    { badge: 'Bước 4/5', title: 'Góc: đổi chéo', step: 4, mask: 'all',
      cap: 'Nếu không có đèn pha nào, tức hai góc chéo bị đổi, làm Y-perm ở vị trí nào cũng được.',
      notes: ['Không có đèn pha (CHÉO) → Y-perm'], segs: [{ a: YPERM, note: 'Góc đúng chỗ ✓' }] },
    ...PLLE.map(([n, a, r]) => caseScene('Bước 5/5', 5, 'Cạnh: ' + n, a,
      'Bước năm: đổi chỗ các cạnh. Trường hợp ' + n + '. ' + low(r), ['Nhận biết: ' + r], 'all')),
    { badge: 'Bạn đã làm được!', title: 'Tóm tắt CFOP rút gọn', step: 6, mask: 'all', summary: true,
      cap: 'Chúc mừng! Học dần từng công thức. Khi đã quen, bạn có thể học thêm F2L, OLL và PLL đầy đủ để giải dưới ba mươi giây.', segs: [{ a: 'y', n: 4 }] },
  ],
  summary: [['Hai tầng đầu', 'như cách cơ bản'], ['Gạch ngang', "F R U R' U' F'"], ['Chữ L', "F U R U' R' F'"]]
    .concat(OLL3.map(([n, a]) => ['Mặt vàng ' + n, a]), [['Góc liền kề (T)', TPERM], ['Góc chéo (Y)', YPERM]], PLLE.map(([n, a]) => ['Cạnh ' + n, a])),
};

const SC4 = "Rw U2 R' F u2 L B2 r' U Fw2 D' R2 F' U2", SC4_SOL = "U2 F R2 D Fw2 U' r B2 L' u2 F' R U2 Rw'";
const M4_YAU = {
  name: 'Rubik 4x4', method: 'Yau',
  steps: ['2 tâm đối diện', '3 cạnh dấu cộng', '4 tâm còn lại', 'Cạnh cuối dấu cộng', 'Ghép 8 cạnh', 'Giải như 3x3'],
  scenes: [
    { badge: 'Cách Yau', title: 'Rubik 4x4 nhanh: Yau', step: 0, mask: 'all', setup: SC4,
      cap: 'Yau là cách người chơi nhanh hay dùng cho bốn nhân bốn. Thay vì ghép hết tâm rồi mới ghép cạnh, ta làm dấu cộng trắng sớm, nên bước ghép cạnh nhanh và dễ nhìn hơn.',
      notes: ['Dùng lại 2 công thức sửa lỗi của cách cơ bản'], segs: [{ a: SC4_SOL, fast: true, note: 'Xem kết quả trước nhé!' }] },
    ...centreScenes('Bước 1/6', 1, 'Hai tâm đối diện', 'wyCtr'),
    { badge: 'Bước 2/6', title: 'Ba cạnh của dấu cộng', step: 2, mask: 'yauCross',
      cap: 'Bước hai: ghép ba cạnh đôi có màu trắng, rồi đưa từng cạnh xuống mặt dưới để làm dấu cộng. Chừa lại một chỗ ở bên trái để còn xoay các lớp bên trong ở bước sau.',
      notes: ['Ghép 2 nửa cạnh trắng trước (tự do)', 'Đưa cạnh đã ghép xuống đáy', 'Chừa 1 chỗ trống ở bên TRÁI'],
      segs: [{ a: 'F2' }, { a: 'R2' }, { a: 'B2' }] },
    { badge: 'Bước 3/6', title: 'Bốn tâm còn lại', step: 3, mask: 'yauCtr',
      cap: 'Bước ba: ghép bốn tâm còn lại, đúng thứ tự màu xanh lá, cam, xanh dương, đỏ. Dùng lại đúng bốn công thức ghép tâm của bước một: chúng chỉ đổi mặt trên và mặt trước, nên dấu cộng ở dưới không bị phá. Mỗi lần đặt mặt đang ghép ra phía trước.',
      notes: ['Thứ tự: xanh lá → cam → xanh dương → đỏ', 'Dùng đúng 4 công thức đã học ở bước một: chỉ đổi mặt trên và mặt trước, không phá dấu cộng ở dưới'], segs: [{ a: CTR_MAC.A[3], note: 'Thả mảnh tâm vào' }, { a: 'y', n: 2 }] },
    { badge: 'Bước 4/6', title: 'Cạnh cuối của dấu cộng', step: 4, mask: 'yauCross',
      cap: 'Bước bốn: ghép cạnh trắng cuối cùng và đặt vào chỗ trống bên trái. Giờ mặt dưới đã có dấu cộng trắng hoàn chỉnh.',
      notes: ['Dấu cộng trắng 4x4 ✓'], segs: [{ a: 'L2', note: 'Đưa cạnh cuối vào dấu cộng' }] },
    { badge: 'Bước 5/6', title: 'Ghép 8 cạnh còn lại', step: 5, mask: 'noCor',
      cap: 'Bước năm: ghép tám cạnh còn lại bằng cách ba, hai, ba. Đặt hai nửa cạnh ở trước trái và trước phải, xoay U w phẩy để ghép, cất cạnh đã ghép bằng R, U phẩy, R phẩy, F, R phẩy, F phẩy, R, rồi xoay U w trả tâm về. Dấu cộng ở dưới không bị phá.',
      notes: ['Hai nửa: TRƯỚC-TRÁI và TRƯỚC-PHẢI', 'Uw\' → ghép · công thức cất · Uw → trả tâm'],
      segs: [
        { a: "Uw'", note: 'Hai nửa ghép lại!' },
        { a: "R U' R' F R' F' R", note: 'Cất cạnh đã ghép lên trên' },
        { a: 'Uw', note: 'Trả tâm về' }] },
    { badge: 'Bước 6/6', title: 'Giải như 3x3', step: 6, mask: 'all', setup: "R U F' L D2 B' U2 R2 F D'",
      cap: 'Bước sáu: dấu cộng đã có sẵn, nên chỉ cần làm tiếp bốn góc trắng, tầng giữa và tầng trên như ba nhân ba. Nhớ hai lỗi chỉ có ở bốn nhân bốn: số cạnh vàng hướng lên là số lẻ, và bước sáu có hai góc đúng chỗ. Xem bài cách cơ bản để biết công thức sửa.',
      notes: ['Dấu cộng có sẵn → làm tiếp từ bước 2 của 3x3', 'Cạnh vàng lên số LẺ → công thức lật cạnh', 'Bước 6 có 2 góc đúng → công thức đổi cạnh'],
      segs: [{ a: "D F' R2 U2 B D2 L' F U' R'", fast: true }] },
    { badge: 'Bạn đã làm được!', title: 'Tóm tắt Yau', step: 7, mask: 'all', summary: true,
      cap: 'Chúc mừng! Yau giúp bạn giải bốn nhân bốn nhanh hơn, vì dấu cộng đã xong sớm.', segs: [{ a: 'y', n: 4 }] },
  ],
  summary: [['2 tâm đối diện', "r U r'"], ['3 cạnh dấu cộng', 'ghép rồi đưa xuống đáy'], ['4 tâm còn lại', "r U r' (không phá dấu cộng)"], ['Cạnh cuối dấu cộng', 'đặt vào chỗ trống'], ['Ghép 8 cạnh (3-2-3)', "Uw' R U' R' F R' F' R Uw"], ['Lỗi lật cạnh', "r2 B2 U2 l U2 r' U2 r U2 F2 r F2 l' B2 r2"], ['Lỗi đổi cạnh', "r2 U2 r2 Uw2 r2 u2"]],
};

LESSONS[2].method = 'Cơ bản'; LESSONS[3].method = 'Cơ bản'; LESSONS[4].method = 'Cơ bản';
const METHODS = { 2: [LESSONS[2], M2_TANG, M2_ORTEGA], 3: [LESSONS[3], M3_CFOP], 4: [LESSONS[4], M4_YAU] };
if (typeof module !== 'undefined') module.exports = { LESSONS, MASKS, METHODS };
