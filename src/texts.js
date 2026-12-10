if (typeof METHODS === "undefined" && typeof global !== "undefined") { global.METHODS = require("./lessons.js").METHODS; }
// Nội dung từng bước nhỏ: [tiêu đề, Nhìn thấy, Làm, Kết quả]. Khoá: "N/cách/cảnh".
// [[ALG]] sẽ được thay bằng công thức của bước nhỏ đó.
const PREVIEW = [['Xem trước kết quả', 'Khối đang bị xáo trộn.', 'Chỉ cần xem: app giải nhanh để bạn thấy đích đến.', 'Mỗi mặt một màu.']];
const SPIN = [['Xem lại khối đã giải', 'Khối đã hoàn thành.', 'Xem khối xoay một vòng, rồi ôn lại bảng công thức bên dưới.', 'Bạn đã học xong cách này!']];
const FLIP = [
  ['Lật khối lên xem mặt dưới', 'Mặt trắng đang ở dưới đáy, khó nhìn.', 'Lật cả khối (x2) để mặt trắng lên trên.', 'Thấy mặt trắng đủ ô, màu bên hông tầng trắng khớp nhau.'],
  ['Lật khối về như cũ', 'Đã kiểm tra xong.', 'Lật lại (x2) để mặt trắng về dưới đáy.', 'Sẵn sàng làm bước tiếp theo.']];
const CORNER_U2 = [
  ['Đưa góc trắng tới trước-phải', 'Một góc có màu trắng đang ở tầng trên, chưa nằm trên chỗ của nó.', 'Xoay mặt trên 2 lần (U2) để góc nằm ở trước-phải, ngay trên chỗ trống.', 'Góc trắng đứng ngay trên chỗ của nó.'],
  ['Lặp R U R\' U\' tới khi góc vào chỗ', 'Màu trắng của góc đang nhìn ra phía trước.', 'Làm [[ALG]], lặp lại 5 lần. Ô "Lần" đếm giúp bạn.', 'Góc vào đúng chỗ ở dưới, màu trắng hướng xuống.']];

// Bước 1 (mặt trắng / tầng 1) dùng chung: scene 2..8 tính từ base
function L1TX(match) {
  const R = (n, w) => ['Trắng nhìn ' + w + ' → ' + n + ' lần', 'Góc nằm ngay trên chỗ trống, màu trắng nhìn ' + w + '.', 'Làm [[ALG]]' + (n > 1 ? ', lặp đủ ' + n + ' lần. Ô "Lần" đếm giúp bạn.' : ' đúng 1 lần.'), 'Góc vào chỗ, màu trắng hướng xuống.'];
  return {
    2: [['Lặp công thức tới khi trắng hướng xuống', 'Một góc trắng ở trước-phải tầng trên, màu trắng hướng lên.', 'Làm [[ALG]], lặp lại và đếm. Trắng hướng lên thì cần 3 lần.', 'Góc trắng nằm ở đáy, trắng hướng xuống. Đây là góc chuẩn.']],
    4: [R(1, 'sang PHẢI')], 5: [R(3, 'LÊN trên')], 6: [R(5, 'ra TRƯỚC')],
    7: [['Đẩy góc kẹt lên tầng trên', 'Góc trắng ở tầng dưới nhưng trắng không hướng xuống' + (match ? ' (hoặc sai chỗ)' : '') + '. Nó đã được đưa tới trước-phải dưới đáy.', 'Làm [[ALG]] một lần.', 'Góc đã lên tầng trên. Giờ lắp lại như bình thường.']],
    8: [['Lật khối lên xem mặt dưới', 'Mặt trắng đang ở dưới đáy, khó nhìn.', 'Lật cả khối (x2) để mặt trắng lên trên.', match ? 'Thấy mặt trắng đủ ô, màu bên hông tầng trắng khớp nhau.' : 'Thấy mặt trắng đủ 4 góc.'],
      ['Lật khối về như cũ', 'Đã kiểm tra xong.', 'Lật lại (x2) để mặt trắng về dưới đáy.', 'Sẵn sàng làm bước tiếp theo.']],
  };
}
const TX = {
  '2/0/0': PREVIEW,
  '2/0/1': [['Xoay cả khối xem 4 mặt bên', 'Khối 2x2 chỉ có 8 góc, mỗi góc 3 màu, không có tâm.', 'Xoay cả khối sang trái (y) 4 lần để xem hết các mặt bên.', 'Khối quay về vị trí ban đầu.']],
  '2/0/2': [['Thử các nước R, U, L, D', 'Mũi tên hồng trên khối chỉ chiều xoay của từng nước.', 'Xem lần lượt R, R\', U, U\', L, L\', D, D\'. Mỗi cặp xoay đi rồi xoay về.', 'Khối trở lại như cũ.']],
  '2/0/11': [
    ['Thấy 2 góc đúng → xoay U tìm vị trí khác', 'Mặt trên có 2 góc đúng chỗ (bên trái). Đây là bẫy: làm công thức sẽ lặp mãi không xong.', 'Đừng làm công thức. Xoay mặt trên (U) sang vị trí khác.', 'Giờ chỉ còn đúng 1 góc đúng chỗ, ở trước-phải.'],
    ['Có 1 góc đúng ở trước-phải → làm công thức', 'Góc đúng chỗ nằm ở trước-phải.', 'Làm [[ALG]].', '3 góc kia đổi chỗ vòng quanh, cả 4 góc đã đúng chỗ.']],
  '2/0/12': [['Làm công thức tới khi đủ 4 góc', 'Chỉ có góc trước-phải đúng chỗ, 3 góc kia sai.', 'Giữ nguyên, không xoay gì, làm [[ALG]]. Chưa xong thì làm thêm 1 lần.', 'Sau 2 lần, cả 4 góc đúng chỗ.']],
  '2/0/13': [
    ['Lặp tới khi góc trước-phải có vàng hướng lên', 'Góc trước-phải: màu vàng chưa hướng lên.', 'Lặp [[ALG]] 2 lần.', 'Màu vàng hướng lên. Tầng dưới trông như bị phá: hoàn toàn bình thường.'],
    ['Chỉ xoay U sang góc tiếp theo', 'Còn một góc chưa có vàng hướng lên.', 'Chỉ xoay mặt trên (U) để đưa nó tới trước-phải. Không xoay cả khối.', 'Góc cần xoay đã ở trước-phải.'],
    ['Lặp tới khi vàng hướng lên', 'Màu vàng của góc này chưa hướng lên.', 'Lặp [[ALG]] 4 lần.', 'Màu vàng hướng lên, tầng dưới tự lành lại.'],
    ['Xoay U cho khớp', 'Mặt trên vàng hết nhưng lệch so với tầng dưới.', 'Xoay U\' cho màu bên hông khớp nhau.', 'Hoàn thành!']],
  '2/0/14': SPIN,
  '2/1/0': PREVIEW,
  '2/1/9': [
    ['Đặt góc trước-trái có vàng nhìn sang trái', 'Chưa có góc nào có màu vàng hướng lên.', 'Xoay U cho góc trước-trái có màu vàng nhìn sang TRÁI.', 'Đúng vị trí để làm công thức.'],
    ['Làm công thức mặt vàng', 'Góc trước-trái có màu vàng nhìn sang trái.', 'Làm [[ALG]].', 'Mặt trên có 1 góc vàng hướng lên.'],
    ['Đặt góc vàng hướng lên ở trước-trái', 'Có đúng 1 góc vàng hướng lên.', 'Xoay U\' để góc đó nằm ở trước-trái.', 'Sẵn sàng làm công thức lần nữa.'],
    ['Làm công thức lần nữa', 'Góc vàng hướng lên nằm ở trước-trái.', 'Làm [[ALG]].', 'Cả mặt trên thành màu vàng.']],
  '2/1/10': [
    ['Không có đèn pha → làm công thức 1 lần', 'Không có đèn pha nào: 2 góc CHÉO nhau bị đổi chỗ.', 'Làm [[ALG]] ở vị trí nào cũng được.', 'Xuất hiện một cặp đèn pha.'],
    ['Đặt đèn pha ở phía sau', 'Có một cặp đèn pha: 2 góc cạnh nhau cùng màu ở một mặt bên.', 'Xoay U để đèn pha nằm ở mặt sau.', 'Đèn pha ở phía sau.'],
    ['Làm công thức đổi góc', 'Đèn pha ở phía sau.', 'Làm [[ALG]].', 'Các góc tầng trên đã đúng thứ tự, chỉ còn lệch.'],
    ['Xoay U cho khớp', 'Tầng trên lệch so với tầng dưới.', 'Xoay U\' cho màu bên hông khớp nhau.', 'Hoàn thành!']],
  '2/1/11': SPIN,
  '2/2/0': PREVIEW,
  '2/2/24': SPIN,
  '3/0/0': PREVIEW,
  '3/0/2': [['Xoay vài nước, nhìn các tâm', 'Chỉ các tâm có màu, các mảnh khác để xám.', 'Xem khối xoay [[ALG]].', 'Các tâm vẫn đứng yên ở giữa mỗi mặt.']],
  '3/0/5': [
    ['Xoay cả khối xem các mặt bên', 'Mặt trên vàng, mặt trước xanh lá.', 'Xoay cả khối sang trái (y) 4 lần.', 'Mặt trước lần lượt là: xanh lá, cam, xanh dương, đỏ.'],
    ['Lật khối xem mặt dưới', 'Mặt dưới đang bị che.', 'Lật cả khối (x2), rồi lật lại (x2).', 'Mặt dưới màu trắng, đối diện mặt vàng.']],
  '3/0/6': [['Xem R rồi R\'', 'Mũi tên hồng chỉ chiều xoay.', 'R: mặt phải xoay LÊN. R\': mặt phải xoay XUỐNG.', 'Khối về như cũ.']],
  '3/0/7': [['Xem U rồi U\'', 'Mũi tên hồng chỉ chiều xoay.', 'U: mặt trên gạt sang TRÁI. U\': gạt sang PHẢI.', 'Khối về như cũ.']],
  '3/0/8': [['Xem F rồi F\'', 'Mũi tên hồng chỉ chiều xoay.', 'F: mặt trước xoay THUẬN chiều kim đồng hồ. F\': ngược lại.', 'Khối về như cũ.']],
  '3/0/9': [['Xem L, D và R2', 'Mũi tên hồng chỉ chiều xoay.', 'L: mặt trái kéo XUỐNG. D: mặt dưới gạt sang PHẢI. R2: mặt phải xoay 2 lần.', 'Khối về như cũ.']],
  '3/0/10': [['Ôn lại R và y', 'Nhìn thẳng vào mặt đang xoay.', 'Không phẩy = thuận chiều kim đồng hồ, có phẩy = ngược lại. y = xoay CẢ KHỐI sang trái.', 'Khối về như cũ.']],
  '3/0/13': [["Xoay U cho chỗ trên-phải không có cánh hoa", "Chỗ trên-phải đang có cánh hoa, nếu xoay tiếp sẽ bị đẩy xuống.", "Xoay [[ALG]].", "Chỗ trên-phải đã trống, không có cánh hoa."], ["Xoay R đưa cạnh lên", "Cạnh trắng ở tầng giữa bên phải, trắng nhìn ra trước.", "Xoay [[ALG]].", "Cạnh trắng lên mặt trên, trắng hướng lên: thêm một cánh hoa."]],
  '3/0/14': [["Xoay U cho chỗ trên-trước không có cánh hoa", "Chỗ trên-trước đang có cánh hoa, nếu xoay tiếp sẽ bị đẩy xuống.", "Xoay [[ALG]].", "Chỗ trên-trước đã trống, không có cánh hoa."], ["Xoay F phẩy đưa cạnh lên", "Cạnh trắng ở tầng giữa bên phải, trắng nhìn sang phải.", "Xoay [[ALG]].", "Cạnh trắng lên mặt trên, trắng hướng lên: thêm một cánh hoa."]],
  '3/0/15': [["Xoay F cho cạnh xuống tầng giữa", "Cạnh trắng ở tầng trên, trước mặt, trắng nhìn ra trước.", "Xoay [[ALG]].", "Cạnh trắng nằm ở tầng giữa bên phải, trắng nhìn ra trước."], ["Xoay U cho chỗ trên-phải không có cánh hoa", "Chỗ trên-phải đang có cánh hoa, nếu xoay tiếp sẽ bị đẩy xuống.", "Xoay [[ALG]].", "Chỗ trên-phải đã trống, không có cánh hoa."], ["Xoay R đưa cạnh lên", "Chỗ trên-phải đã trống.", "Xoay [[ALG]].", "Cạnh trắng lên mặt trên, trắng hướng lên: thêm một cánh hoa."]],
  '3/0/16': [["Xoay U cho chỗ trên-trước không có cánh hoa", "Chỗ trên-trước đang có cánh hoa, nếu xoay tiếp sẽ bị đẩy xuống.", "Xoay [[ALG]].", "Chỗ trên-trước đã trống, không có cánh hoa."], ["Xoay F hai lần", "Cạnh trắng nằm dưới mặt trước, trắng hướng xuống. Chỗ trên-trước đã trống.", "Xoay [[ALG]].", "Cạnh trắng lên mặt trên, trắng hướng lên: thêm một cánh hoa."]],
  '3/0/17': [["Xoay U cho chỗ trên-trước không có cánh hoa", "Chỗ trên-trước đang có cánh hoa, nếu xoay tiếp sẽ bị đẩy xuống.", "Xoay [[ALG]].", "Chỗ trên-trước đã trống, không có cánh hoa."], ["Xoay F cho cạnh lên tầng giữa", "Cạnh trắng nằm dưới mặt trước, trắng nhìn ra trước.", "Xoay [[ALG]].", "Cạnh trắng nằm ở tầng giữa bên trái, trắng nhìn ra trước."], ["Xoay U cho chỗ trên-trái không có cánh hoa", "Chỗ trên-trái đang có cánh hoa, nếu xoay tiếp sẽ bị đẩy xuống.", "Xoay [[ALG]].", "Chỗ trên-trái đã trống, không có cánh hoa."], ["Xoay L phẩy đưa cạnh lên", "Chỗ trên-trái đã trống.", "Xoay [[ALG]].", "Cạnh trắng lên mặt trên, trắng hướng lên: thêm một cánh hoa."]],
  '3/0/18': [
    ['Xoay U cho cánh hoa trùng màu tâm', 'Đã có bông hoa, nhưng màu còn lại của các cánh chưa trùng tâm bên dưới.', 'Xoay U\'.', 'Màu các cánh trùng với tâm bên dưới.'],
    ['Xoay mặt trước 2 lần', 'Cánh hoa phía trước đã trùng màu tâm xanh lá.', 'Xoay F2.', 'Cạnh trắng-xanh lá chạy xuống đáy, đúng chỗ.'],
    ['Làm tương tự 3 cánh còn lại', '3 cánh còn lại cũng đã trùng màu tâm. (Khi tự làm, thường phải xoay U riêng cho từng cánh.)', 'Xoay R2, B2, L2.', 'Dấu cộng trắng ở đáy.']],
  '3/0/19': FLIP,
  '3/0/22': [
    ['Đưa góc trắng tới trước-phải', 'Một góc trắng ở tầng trên, chưa nằm trên chỗ của nó.', 'Xoay U2.', 'Góc ở trước-phải, ngay trên chỗ của nó. Màu trắng nhìn sang PHẢI.'],
    ['Trắng nhìn sang phải → làm 1 lần', 'Màu trắng của góc nhìn sang phải.', 'Làm [[ALG]] 1 lần.', 'Góc vào đúng chỗ.']],
  '3/0/23': [['Trắng nhìn ra trước → làm 5 lần', 'Góc ở trước-phải tầng trên, màu trắng nhìn ra phía TRƯỚC.', 'Làm [[ALG]] 5 lần.', 'Góc vào đúng chỗ.']],
  '3/0/24': [
    ['Đưa góc tới trước-phải', 'Góc trắng tiếp theo ở tầng trên.', 'Xoay U\'.', 'Góc ở trước-phải, màu trắng hướng LÊN trên.'],
    ['Trắng hướng lên → làm 3 lần', 'Màu trắng của góc hướng lên.', 'Làm [[ALG]] 3 lần.', 'Góc vào đúng chỗ.']],
  '3/0/25': [['Đẩy góc kẹt lên tầng trên', 'Góc trắng ở tầng dưới nhưng sai chỗ hoặc trắng không hướng xuống. Nó đã được đưa tới trước-phải dưới đáy.', 'Làm [[ALG]] một lần.', 'Góc đã lên tầng trên. Giờ lắp lại như bình thường.']],
  '3/0/30': [['Đẩy cạnh kẹt lên tầng trên', 'Một cạnh ở tầng giữa sai chỗ hoặc bị lật, đã đặt ở trước-phải.', 'Làm [[ALG]] một lần.', 'Cạnh kẹt lên tầng trên. Giờ làm lại như bình thường.']],
  '3/0/26': FLIP,
  '3/0/28': [
    ['Xoay U tạo chữ T ngược', 'Một cạnh không có màu vàng ở tầng trên, màu phía trước chưa khớp tâm.', 'Xoay U\'.', 'Màu trước khớp tâm xanh lá (chữ T ngược). Màu trên của cạnh là màu cam, trùng tâm bên PHẢI.'],
    ['Màu trên trùng tâm phải → công thức sang phải', 'Chữ T ngược, màu trên của cạnh trùng tâm bên phải.', 'Làm [[ALG]].', 'Cạnh vào tầng giữa, bên phải.']],
  '3/0/29': [
    ['Xoay U tạo chữ T ngược', 'Cạnh tiếp theo ở tầng trên.', 'Xoay U.', 'Màu trước khớp tâm. Màu trên của cạnh là màu đỏ, trùng tâm bên TRÁI.'],
    ['Màu trên trùng tâm trái → công thức sang trái', 'Chữ T ngược, màu trên trùng tâm bên trái.', 'Làm [[ALG]].', 'Cạnh vào tầng giữa, bên trái.']],
  '3/0/31': [
    ['Xoay khối ra sau', 'Hai cạnh tầng giữa phía sau cũng làm như vậy.', 'Xoay cả khối nửa vòng (y2) để mặt sau ra phía trước.', 'Làm tiếp 2 cạnh đó như vừa học.'],
    ['Xoay khối về như cũ', 'Đủ 4 cạnh tầng giữa.', 'Xoay lại (y2).', 'Tầng 1 và tầng 2 hoàn thành.']],
  '3/0/32': [
    ['Chấm → làm công thức 1 lần', 'Chỉ có tâm vàng hướng lên (một chấm), không cạnh vàng nào hướng lên.', 'Làm [[ALG]].', 'Ra hình chữ L.'],
    ['Đặt chữ L ở 9 giờ và 12 giờ', 'Chữ L đang ở trước-phải.', 'Xoay U2.', 'Chữ L ở sau-trái, như kim đồng hồ chỉ 9 giờ và 12 giờ.'],
    ['Chữ L → làm công thức', 'Chữ L ở sau-trái.', 'Làm [[ALG]].', 'Ra gạch ngang (nằm ngang).'],
    ['Gạch ngang → làm công thức', 'Gạch ngang nằm ngang.', 'Làm [[ALG]].', 'Dấu cộng vàng hoàn chỉnh.']],
  '3/0/33': [
    ['Xoay U tới khi 2 cạnh khớp màu', 'Chưa có 2 cạnh vàng khớp màu với tâm bên dưới.', 'Xoay U.', '2 cạnh khớp màu: ở phía SAU và bên PHẢI.'],
    ['2 cạnh khớp ở sau + phải → làm công thức', 'Hai cạnh khớp nằm ở sau và phải.', 'Làm [[ALG]].', 'Các cạnh đổi chỗ, còn lệch một nấc.'],
    ['Xoay U', 'Mặt trên lệch một nấc.', 'Xoay U.', 'Cả 4 cạnh khớp màu tâm.']],
  '3/0/34': [['Góc đúng ở trước-phải → làm công thức', 'Chỉ góc trước-phải đúng chỗ (3 màu trùng 3 tâm), chưa cần đúng hướng.', 'Làm [[ALG]]. Chưa xong thì làm thêm 1 lần.', 'Cả 4 góc đúng chỗ.']],
  '3/0/35': [
    ['Không có góc nào đúng → làm 1 lần', 'Không góc nào đúng chỗ.', 'Làm [[ALG]] ở vị trí nào cũng được.', 'Có 1 góc đúng chỗ.'],
    ['Xoay cả khối cho góc đúng ra trước-phải', 'Góc đúng chỗ đang ở vị trí khác.', 'Xoay cả khối (y).', 'Góc đúng ở trước-phải.'],
    ['Làm công thức', 'Góc đúng ở trước-phải.', 'Làm [[ALG]].', 'Cả 4 góc đúng chỗ.'],
    ['Cầm khối về như lúc đầu', 'Khối đang bị xoay lệch so với lúc đầu.', 'Xoay cả khối (y\').', 'Mặt xanh lá lại ở phía trước.']],
  '3/0/36': [
    ['Lặp tới khi góc trước-phải có vàng hướng lên', 'Góc trước-phải: màu vàng chưa hướng lên.', 'Lặp [[ALG]] 4 lần.', 'Vàng hướng lên. Tầng dưới trông như bị phá: bình thường!'],
    ['Chỉ xoay U sang góc tiếp theo', 'Còn một góc chưa có vàng hướng lên.', 'Chỉ xoay mặt trên (U). Tuyệt đối không xoay cả khối.', 'Góc cần xoay đã ở trước-phải.'],
    ['Lặp tới khi vàng hướng lên', 'Màu vàng của góc này chưa hướng lên.', 'Lặp [[ALG]] 2 lần.', 'Màu vàng hướng lên.'],
    ['Xoay U cho khớp', 'Mọi góc vàng đã hướng lên, tầng dưới tự lành lại.', 'Xoay U\' cho mặt trên khớp.', 'Hoàn thành!']],
  '3/0/37': SPIN,
  '3/1/0': PREVIEW,
  '3/1/2': [['Gạch ngang → làm công thức', 'Gạch ngang vàng nằm ngang (trái-phải).', 'Làm [[ALG]].', 'Dấu cộng vàng hoàn chỉnh.']],
  '3/1/3': [['Chữ L ở 9h–12h → làm công thức', 'Chữ L vàng nằm ở sau-trái.', 'Làm [[ALG]].', 'Dấu cộng vàng hoàn chỉnh.']],
  '3/1/4': [
    ['Chấm → làm công thức gạch ngang', 'Không cạnh vàng nào hướng lên (một chấm).', 'Làm [[ALG]].', 'Ra hình chữ L ở trước-phải.'],
    ['Đặt chữ L ở sau-trái', 'Chữ L ở trước-phải.', 'Xoay U2.', 'Chữ L ở sau-trái (9 giờ và 12 giờ).'],
    ['Làm công thức chữ L', 'Chữ L ở sau-trái.', 'Làm [[ALG]].', 'Dấu cộng vàng hoàn chỉnh.']],
  '3/1/12': [['Đèn pha bên trái → T-perm', 'Có đèn pha: 2 góc cạnh nhau cùng màu ở một mặt bên (góc LIỀN KỀ bị đổi). Đèn pha ở bên TRÁI.', 'Làm [[ALG]].', 'Các góc về đúng chỗ. Cạnh có thể còn sai: làm tiếp bước 5.']],
  '3/1/13': [['Không có đèn pha → Y-perm', 'Không có đèn pha nào (góc CHÉO bị đổi).', 'Làm [[ALG]] ở vị trí nào cũng được.', 'Các góc về đúng chỗ. Cạnh có thể còn sai: làm tiếp bước 5.']],
  '3/1/18': SPIN,
  '4/0/0': PREVIEW,
  '4/0/6': [["Công thức đưa mảnh vào dưới-phải", "Mảnh đúng màu ở mặt trên, góc PHẢI-GẦN (bên phải, gần bạn).", "Làm [[ALG]].", "Mảnh vào dưới-phải. Các ô đã ghép của mặt trước vẫn nguyên."]],
  '4/1/2': [["Công thức đưa mảnh vào dưới-phải", "Mảnh đúng màu ở mặt trên, góc PHẢI-GẦN (bên phải, gần bạn).", "Làm [[ALG]].", "Mảnh vào dưới-phải. Các ô đã ghép của mặt trước vẫn nguyên."]],
  '4/0/7': [["Công thức đưa mảnh vào trên-phải", "Mảnh đúng màu ở mặt trên, góc PHẢI-XA (bên phải, phía sau).", "Làm [[ALG]].", "Mảnh vào trên-phải. Các ô đã ghép của mặt trước vẫn nguyên."]],
  '4/1/3': [["Công thức đưa mảnh vào trên-phải", "Mảnh đúng màu ở mặt trên, góc PHẢI-XA (bên phải, phía sau).", "Làm [[ALG]].", "Mảnh vào trên-phải. Các ô đã ghép của mặt trước vẫn nguyên."]],
  '4/0/8': [["Công thức đưa mảnh vào trên-trái", "Mảnh đúng màu ở mặt trên, góc TRÁI-XA (bên trái, phía sau).", "Làm [[ALG]].", "Mảnh vào trên-trái. Các ô đã ghép của mặt trước vẫn nguyên."]],
  '4/1/4': [["Công thức đưa mảnh vào trên-trái", "Mảnh đúng màu ở mặt trên, góc TRÁI-XA (bên trái, phía sau).", "Làm [[ALG]].", "Mảnh vào trên-trái. Các ô đã ghép của mặt trước vẫn nguyên."]],
  '4/0/9': [["Công thức đưa mảnh vào dưới-trái", "Mảnh đúng màu ở mặt trên, góc PHẢI-GẦN (bên phải, gần bạn).", "Làm [[ALG]].", "Mảnh vào dưới-trái. Các ô đã ghép của mặt trước vẫn nguyên."]],
  '4/1/5': [["Công thức đưa mảnh vào dưới-trái", "Mảnh đúng màu ở mặt trên, góc PHẢI-GẦN (bên phải, gần bạn).", "Làm [[ALG]].", "Mảnh vào dưới-trái. Các ô đã ghép của mặt trước vẫn nguyên."]],

  '4/0/3': [['Thử Rw, r và Uw', 'Rw: 2 lớp phải. r: chỉ lớp trong bên phải. Uw: 2 lớp trên.', 'Xem từng nước xoay đi rồi xoay về.', 'Khối về như cũ.']],
  '4/0/10': [['Kiểm tra thứ tự màu quanh khối', 'Đã ghép xong 6 tâm.', 'Xoay cả khối (y) 4 lần, nhìn mặt trước.', 'Thứ tự đúng: xanh lá → cam → xanh dương → đỏ.']],
  '4/0/11': [
    ['Ghép hai nửa cạnh bằng Uw\'', 'Hai nửa của cùng một cạnh: một ở trước-trái (lớp trên), một ở trước-phải (lớp dưới).', 'Xoay Uw\'.', 'Hai nửa ghép lại ở trước-phải.'],
    ['Cất cạnh đã ghép lên trên', 'Cạnh vừa ghép đang ở trước-phải.', 'Làm [[ALG]].', 'Cạnh đã ghép lên tầng trên, cạnh chưa ghép thế vào chỗ.'],
    ['Trả tâm về bằng Uw', 'Các tâm đang bị lệch do Uw\'.', 'Xoay Uw.', 'Các tâm về chỗ cũ.']],
  '4/0/12': [['Giải như 3x3 (xem nhanh)', 'Tâm và cạnh đã ghép xong: khối giống một khối 3x3 lớn.', 'Giải bằng 7 bước 3x3, chỉ xoay lớp ngoài.', 'Khối hoàn thành (nếu không gặp 2 lỗi riêng của 4x4).']],
  '4/0/13': [['Lật cạnh bằng công thức dài', 'Số cạnh vàng hướng lên là số lẻ. Một cạnh bị lật nằm ở phía trước.', 'Làm [[ALG]].', 'Cạnh được lật lại. Làm tiếp dấu cộng vàng như 3x3.']],
  '4/0/14': [
    ['2 góc đúng ở bước 6 → công thức đổi cạnh', 'Bước 6: mặt trên có 2 góc đúng chỗ, công thức góc không bao giờ xong.', 'Làm [[ALG]] ở vị trí nào cũng được.', '2 cạnh đổi chỗ cho nhau.'],
    ['Làm lại bước 5: khớp cạnh vàng', 'Các cạnh vàng giờ bị lệch.', 'Làm theo bước 5 của 3x3: [[ALG]].', '4 cạnh khớp màu tâm.'],
    ['Làm lại bước 6: góc về đúng chỗ', 'Có 1 góc đúng chỗ ở trước-phải.', 'Làm [[ALG]] 2 lần.', 'Cả 4 góc đúng chỗ.'],
    ['Bước 7: xoay góc thứ nhất', 'Góc trước-phải chưa có vàng hướng lên.', 'Lặp [[ALG]] 2 lần.', 'Vàng hướng lên.'],
    ['Chỉ xoay U sang góc tiếp theo', 'Còn góc chưa hướng lên.', 'Xoay U.', 'Góc cần xoay ở trước-phải.'],
    ['Xoay góc thứ hai', 'Vàng chưa hướng lên.', 'Lặp [[ALG]] 2 lần.', 'Vàng hướng lên.'],
    ['Chỉ xoay U sang góc tiếp theo', 'Còn góc chưa hướng lên.', 'Xoay U2.', 'Góc cần xoay ở trước-phải.'],
    ['Xoay góc thứ ba', 'Vàng chưa hướng lên.', 'Lặp [[ALG]] 2 lần.', 'Mọi góc vàng hướng lên.'],
    ['Xoay U cho khớp', 'Mặt trên lệch so với tầng dưới.', 'Xoay U.', 'Tầng dưới tự lành lại.'],
    ['Cầm khối về như lúc đầu', 'Khối đang xoay lệch so với lúc đầu.', 'Xoay cả khối (y\').', 'Hoàn thành!']],
  '4/0/15': SPIN,
  '4/1/0': PREVIEW,
  '4/1/6': [
    ['Đưa cạnh trắng-xanh lá xuống đáy', 'Cạnh trắng-xanh lá đã ghép, nằm ở trên-trước, màu trắng hướng lên.', 'Xoay F2.', 'Cạnh xuống đáy, đúng chỗ trong dấu cộng.'],
    ['Đưa cạnh trắng-cam xuống đáy', 'Cạnh trắng-cam đã ghép, nằm ở trên-phải.', 'Xoay R2.', 'Cạnh xuống đáy bên phải.'],
    ['Đưa cạnh trắng-xanh dương xuống đáy', 'Cạnh trắng-xanh dương đã ghép, nằm ở trên-sau.', 'Xoay B2.', 'Có 3 cạnh dấu cộng, chừa chỗ bên trái.']],
  '4/1/7': [
    ['Thả mảnh tâm bằng công thức ghép tâm', 'Ghép 4 tâm bên. Công thức ghép tâm chỉ đổi mặt trên và mặt trước nên không phá 3 cạnh dưới.', 'Làm [[ALG]].', 'Mảnh tâm được đưa vào.'],
    ['Kiểm tra thứ tự màu', 'Các tâm bên đã ghép.', 'Xoay cả khối (y) 2 lần.', 'Đúng thứ tự: xanh lá → cam → xanh dương → đỏ.']],
  '4/1/8': [['Đưa cạnh cuối vào dấu cộng', 'Cạnh trắng-đỏ đã ghép nằm ở trên-trái, màu trắng hướng lên.', 'Xoay L2.', 'Cạnh xuống đáy bên trái: dấu cộng trắng hoàn chỉnh.']],
  '4/1/9': [
    ['Ghép hai nửa cạnh bằng Uw\'', 'Hai nửa của cùng một cạnh: một ở trước-trái (lớp trên), một ở trước-phải (lớp dưới).', 'Xoay Uw\'.', 'Hai nửa ghép lại ở trước-phải.'],
    ['Cất cạnh đã ghép lên trên', 'Cạnh vừa ghép ở trước-phải.', 'Làm [[ALG]].', 'Cạnh đã ghép lên tầng trên, cạnh chưa ghép thế vào chỗ.'],
    ['Trả tâm về bằng Uw', 'Các tâm đang lệch.', 'Xoay Uw.', 'Tâm về chỗ cũ, dấu cộng dưới không bị phá.']],
  '4/1/10': [['Giải như 3x3 (xem nhanh)', 'Dấu cộng trắng đã có sẵn.', 'Làm tiếp từ bước 2 của 3x3 (4 góc trắng), chỉ xoay lớp ngoài.', 'Khối hoàn thành (nhớ 2 lỗi riêng của 4x4).']],
  '4/1/11': SPIN,
};
for (const [mi, match, start] of [[0, true, 3], [1, true, 1], [2, false, 1]]) { const o = L1TX(match); for (const k in o) TX['2/' + mi + '/' + (start + (+k) - 1)] = o[k]; }
function applyTexts(METHODS) {
  for (const N of [2, 3, 4]) METHODS[N].forEach((M, mi) => M.scenes.forEach((s, si) => {
    const tx = TX[N + '/' + mi + '/' + si]; if (!tx) return;
    (s.segs || []).forEach((g, k) => { const r = tx[k]; if (r) { g.t = r[0]; g.see = r[1]; g.act = r[2]; g.res = r[3]; } });
  }));
}
applyTexts(METHODS);
if (typeof module !== 'undefined') module.exports = { TX, applyTexts };
