'use strict'
// One record per scene. Six building blocks and six lines in conversation order.
const stages=[
 ['Làm quen','Chào hỏi, trao đổi thông tin và xử lý lúc nghe chưa rõ.',4],
 ['Một ngày ở Seoul','Gọi món, hỏi giá và thanh toán.',8],
 ['Đi lại và du lịch','Tìm đường, đi tàu và xử lý những việc ngoài dự tính.',14],
 ['Bạn bè và sở thích','Rủ bạn, kể chuyện, từ chối và đổi lịch.',11],
 ['Sống tự lập','Mua sắm, đặt hẹn và nhờ giúp đỡ.',12],
 ['Tiếng Hàn ở công ty','Trao đổi với đồng nghiệp, họp nhóm và báo lỗi phần mềm.',9]
]
const scenes=[]
function scene(title,pattern,note,challenge,words,dialog){
 const unpack=line=>line.split('|').map(pair=>pair.split('~'))
 scenes.push({id:scenes.length,title,pattern,note,challenge,words:unpack(words),lines:unpack(dialog)})
}
scene('Chào bạn mới','저는 …예요 / 이에요','Dùng 저는 để mở lời giới thiệu. Sau danh từ kết thúc bằng nguyên âm, dùng 예요. Sau phụ âm cuối, dùng 이에요.','Giới thiệu tên thật của bạn rồi hỏi tên người đối diện.',
'안녕하세요~Xin chào|저~Tôi (khiêm nhường)|이름~Tên|성함~Tên (kính ngữ)|반갑다~Vui khi gặp|저도~Tôi cũng vậy',
'안녕하세요. 저는 지민이에요.~Xin chào. Mình là Jimin.|안녕하세요, 지민 씨.~Chào bạn Jimin.|성함이 어떻게 되세요?~Bạn tên là gì ạ?|저는 뚜예요. 베트남 이름이에요.~Mình là Tú. Đó là tên tiếng Việt.|만나서 반가워요.~Rất vui được gặp bạn.|저도 반가워요.~Mình cũng rất vui.')
scene('Quê quán và nơi ở','에서 왔어요 · 에 살아요','에서 chỉ nơi xuất phát trong câu hỏi bạn từ đâu đến. Dùng 에 trước 살아요 khi nói nơi đang sống.','Nói bạn đến từ Việt Nam và hiện đang sống ở Hà Nội. Sau đó hỏi lại người kia.',
'어디~Đâu|베트남~Việt Nam|한국~Hàn Quốc|하노이~Hà Nội|서울~Seoul|살다~Sống, cư trú',
'어디에서 왔어요?~Bạn đến từ đâu?|베트남에서 왔어요.~Mình đến từ Việt Nam.|지금 어디에 살아요?~Bây giờ bạn sống ở đâu?|하노이에 살아요. 지민 씨는요?~Mình sống ở Hà Nội. Còn Jimin?|저는 서울에 살아요.~Mình sống ở Seoul.|서울에 꼭 가 보고 싶어요.~Mình rất muốn đến Seoul một lần.')
scene('Bạn làm nghề gì?','무슨 …? · 에서 일해요','무슨 đứng trước danh từ để hỏi loại công việc. Dùng 에서 cho nơi diễn ra hoạt động như làm việc, học tập.','Nói nghề và nơi làm việc của bạn. Thử đổi sang vai một sinh viên.',
'일~Công việc|회사~Công ty|개발자~Lập trình viên|학생~Học sinh, sinh viên|만들다~Làm, tạo ra|앱~Ứng dụng',
'무슨 일을 하세요?~Bạn làm nghề gì?|저는 개발자예요.~Mình là lập trình viên.|어디에서 일하세요?~Bạn làm việc ở đâu?|하노이에 있는 회사에서 일해요.~Mình làm ở một công ty tại Hà Nội.|주로 뭘 만드세요?~Bạn thường làm sản phẩm gì?|웹사이트하고 앱을 만들어요.~Mình làm website và ứng dụng.')
scene('Gia đình của mình','하고 · 있어요','Nối hai danh từ bằng 하고 trong hội thoại. Khi kể người thân mình có, dùng 있어요. 남동생 là em trai, 여동생 là em gái.','Kể gia đình có bao nhiêu người. Thay thành viên trong câu mẫu cho đúng với nhà bạn.',
'가족~Gia đình|부모님~Bố mẹ|동생~Em ruột|형제자매~Anh chị em|네 명~Bốn người|같이~Cùng nhau',
'가족이 몇 명이에요?~Gia đình bạn có mấy người?|저까지 네 명이에요.~Tính cả mình thì bốn người.|형제자매가 있어요?~Bạn có anh chị em không?|네, 여동생이 한 명 있어요.~Có, mình có một em gái.|부모님하고 같이 살아요?~Bạn sống cùng bố mẹ à?|네, 다 같이 살아요.~Ừ, cả nhà sống cùng nhau.')
scene('Khi nghe chưa rõ','다시 … 주세요','Để nhờ ai làm gì, dùng dạng 아/어 주세요. 다시 là làm lại, 천천히 là chậm rãi. Nói rõ bạn cần người kia làm gì.','Xin người đối diện nói chậm và lặp lại, sau đó nhắc lại giờ vừa nghe.',
'다시~Lại một lần nữa|천천히~Chậm rãi|말하다~Nói|한 번~Một lần|이해하다~Hiểu|조금~Một chút',
'내일 세 시에 만나요.~Ngày mai gặp nhau lúc ba giờ nhé.|죄송하지만 다시 말해 주세요.~Xin lỗi, bạn nói lại giúp mình nhé.|내일 세 시에 만나요.~Ngày mai gặp nhau lúc ba giờ.|조금 천천히 말해 주세요.~Bạn nói chậm một chút nhé.|내일 세 시예요.~Ngày mai, lúc ba giờ nhé.|아, 내일 세 시요? 알겠어요.~À, ba giờ ngày mai ạ? Mình hiểu rồi.')
scene('Học tiếng Hàn','-고 있어요 · -고 싶어요','Gắn 고 있어요 vào thân động từ để nói việc đang làm. Đổi sang 고 싶어요 để bày tỏ điều mình muốn làm.','Nói bạn đang học gì, lý do học và một việc muốn làm bằng tiếng Hàn.',
'한국어~Tiếng Hàn|배우다~Học một kỹ năng|왜~Tại sao|친구~Bạn bè|이야기하다~Trò chuyện|매일~Mỗi ngày',
'요즘 뭘 배우고 있어요?~Dạo này bạn đang học gì?|한국어를 배우고 있어요.~Mình đang học tiếng Hàn.|왜 한국어를 배워요?~Tại sao bạn học tiếng Hàn?|한국 친구하고 이야기하고 싶어요.~Mình muốn nói chuyện với bạn Hàn Quốc.|매일 공부해요?~Bạn học mỗi ngày à?|네, 하루에 이십 분씩 공부해요.~Ừ, mỗi ngày mình học hai mươi phút.')

scene('Gọi cà phê','한 잔 · 두 잔','잔 là đơn vị đếm đồ uống trong cốc. Trước đơn vị đếm, 하나 và 둘 đổi thành 한 và 두.','Gọi hai ly cà phê đá mang đi rồi đổi thành một ly uống tại quán.',
'커피~Cà phê|아메리카노~Americano|아이스~Đá, lạnh|한 잔~Một ly|따뜻하다~Ấm, nóng|가져가다~Mang đi',
'주문하시겠어요?~Bạn muốn gọi món gì ạ?|아메리카노 한 잔 주세요.~Cho mình một ly Americano.|따뜻한 걸로 드릴까요?~Bạn dùng nóng nhé?|아니요, 아이스로 주세요.~Không, cho mình loại có đá.|여기서 드세요?~Bạn dùng ở đây ạ?|아니요, 가져갈게요.~Không, mình mang đi.')
scene('Chọn món ở quán','명 · 인분','명 đếm người, 인분 đếm khẩu phần. Dùng 하고 để gọi thêm món trong cùng một lượt.','Gọi món cho ba người, hỏi món đặc trưng và xin thêm nước.',
'몇 분~Mấy vị khách|두 명~Hai người|메뉴~Thực đơn|비빔밥~Cơm trộn|불고기~Thịt bò ướp nướng|인분~Suất ăn',
'몇 분이세요?~Mình đi mấy người ạ?|두 명이에요.~Hai người ạ.|메뉴 여기 있어요.~Thực đơn đây ạ.|여기 뭐가 맛있어요?~Ở đây món gì ngon ạ?|불고기가 맛있어요.~Món thịt bò nướng ngon ạ.|그럼 불고기 이 인분하고 물 주세요.~Vậy cho mình hai suất thịt bò nướng và nước.')
scene('Ăn cay và đổi món','안 … · 빼 주세요','Đặt 안 trước tính từ để phủ định. Nói tên nguyên liệu rồi thêm 빼 주세요 khi muốn bỏ nguyên liệu đó.','Hỏi món có cay không và yêu cầu bỏ ớt. Thử đổi nguyên liệu thành hành.',
'맵다~Cay|고추~Ớt|파~Hành lá|빼다~Bỏ ra|소스~Nước xốt|따로~Để riêng',
'이거 많이 매워요?~Món này cay lắm không?|조금 매워요.~Hơi cay một chút.|안 매운 음식도 있어요?~Có món không cay không ạ?|네, 이 김밥은 안 매워요.~Có, cơm cuộn này không cay.|그럼 김밥 주세요. 파는 빼 주세요.~Vậy cho mình cơm cuộn, bỏ hành giúp mình.|네, 소스는 따로 드릴게요.~Vâng, mình sẽ để xốt riêng.')
scene('Mua trái cây','얼마예요? · 개','Dùng 얼마 để hỏi giá. 개 đếm từng quả. Với giá tiền, 천 là nghìn và 만 là mười nghìn.','Hỏi giá một quả, đặt mua ba quả rồi nhắc lại tổng tiền.',
'사과~Táo|바나나~Chuối|하나~Một|세 개~Ba cái|천 원~Một nghìn won|만 원~Mười nghìn won',
'사과 한 개에 얼마예요?~Một quả táo bao nhiêu tiền?|한 개에 이천 원이에요.~Hai nghìn won một quả.|세 개 주세요.~Cho mình ba quả.|모두 육천 원이에요.~Tổng cộng sáu nghìn won.|바나나도 있어요?~Có chuối nữa không ạ?|오늘은 다 팔렸어요.~Hôm nay bán hết rồi.')
scene('Thanh toán','(으)로 · 주세요','Dùng 로 sau nguyên âm hoặc ㄹ, 으로 sau phụ âm khác để nói phương tiện hoặc cách làm. Ví dụ 카드로, 현금으로.','Trả bằng thẻ, xin hóa đơn và từ chối túi.',
'카드~Thẻ|현금~Tiền mặt|결제~Thanh toán|영수증~Hóa đơn|봉투~Túi đựng|필요하다~Cần',
'어떻게 결제하시겠어요?~Bạn muốn thanh toán thế nào?|카드로 할게요.~Mình trả bằng thẻ.|봉투 필요하세요?~Bạn có cần túi không?|아니요, 괜찮아요.~Không, cảm ơn.|영수증 드릴까요?~Bạn lấy hóa đơn chứ?|네, 영수증 주세요.~Vâng, cho mình hóa đơn.')
scene('Đặt bàn qua điện thoại','-고 싶은데요','Đuôi 고 싶은데요 mở lời về điều mình muốn rồi để người nghe phản hồi. Nói giờ bằng số thuần Hàn, phút bằng số Hán Hàn.','Đặt bàn cho bốn người lúc bảy giờ rưỡi tối và để lại tên.',
'예약하다~Đặt trước|오늘 저녁~Tối nay|일곱 시~Bảy giờ|반~Rưỡi, nửa|자리~Chỗ ngồi|성함~Tên (kính ngữ)',
'여보세요, 식당이죠?~A lô, đây là nhà hàng phải không ạ?|네, 무엇을 도와드릴까요?~Vâng, tôi giúp gì được ạ?|오늘 저녁 일곱 시 반에 예약하고 싶은데요.~Tôi muốn đặt bàn lúc bảy rưỡi tối nay.|몇 분이세요?~Mình đi mấy người ạ?|네 명이에요. 자리가 있어요?~Bốn người ạ. Có chỗ không?|네, 성함이 어떻게 되세요?~Có ạ, xin cho biết tên của bạn.')


scene('Hỏi đường','-(으)세요','Bỏ 다 rồi thêm 세요 sau nguyên âm hoặc 으세요 sau phần lớn phụ âm để chỉ dẫn lịch sự. 가다 thành 가세요.','Hỏi đường tới nhà ga, rồi chỉ cho người khác đi thẳng và rẽ trái.',
'길~Đường|역~Nhà ga|직진하다~Đi thẳng|왼쪽~Bên trái|오른쪽~Bên phải|사거리~Ngã tư',
'실례합니다. 서울역이 어디예요?~Xin lỗi, ga Seoul ở đâu ạ?|여기서 쭉 직진하세요.~Từ đây cứ đi thẳng.|사거리에서 왼쪽으로 가요?~Đến ngã tư thì rẽ trái ạ?|아니요, 오른쪽으로 가세요.~Không, hãy rẽ phải.|걸어서 얼마나 걸려요?~Đi bộ mất bao lâu?|십 분 정도 걸려요.~Khoảng mười phút.')
scene('Đổi tuyến tàu điện','-에서 … 까지','에서 và 까지 đánh dấu điểm đi và điểm đến. Khi đổi tàu, dùng tên ga với 에서 và tuyến mới với (으)로.','Nói điểm đi và điểm đến, hỏi chỗ đổi tàu rồi nhắc lại số tuyến.',
'지하철~Tàu điện ngầm|호선~Tuyến tàu đánh số|갈아타다~Đổi tuyến|내리다~Xuống xe|타다~Lên xe|출구~Lối ra',
'여기서 강남역까지 어떻게 가요?~Từ đây đi ga Gangnam thế nào?|이호선을 타세요.~Bạn đi tuyến số hai nhé.|중간에 갈아타야 해요?~Giữa đường phải đổi tàu không?|아니요, 한 번에 가요.~Không, đi một chuyến là tới.|몇 번 출구로 나가요?~Mình ra cửa số mấy?|삼 번 출구로 나가세요.~Bạn ra cửa số ba.')
scene('Đi taxi','-아/어 주세요','Dùng 가 주세요 để nhờ tài xế đi đến đâu, 세워 주세요 để nhờ dừng xe. 앞에서 xác định điểm dừng ở phía trước.','Đưa địa chỉ, hỏi thời gian di chuyển và đề nghị dừng trước khách sạn.',
'택시~Taxi|주소~Địa chỉ|호텔~Khách sạn|앞~Phía trước|세우다~Cho xe dừng|길이 막히다~Tắc đường',
'어디로 가세요?~Bạn đi đâu ạ?|이 주소로 가 주세요.~Làm ơn đến địa chỉ này.|지금 길이 좀 막혀요.~Bây giờ đường hơi tắc.|삼십 분 안에 갈 수 있어요?~Có thể tới trong ba mươi phút không ạ?|네, 어디에 세워 드릴까요?~Được, bạn muốn tôi dừng ở đâu?|호텔 앞에 세워 주세요.~Dừng trước khách sạn giúp mình.')
scene('Nhận phòng','-아/어도 돼요?','Dùng đuôi này để xin phép. 맡기다 thành 맡겨도 돼요? Đổi động từ để hỏi có thể vào phòng hoặc dùng tiện nghi không.','Xác nhận đặt phòng, xin gửi hành lý và hỏi giờ nhận phòng.',
'체크인~Nhận phòng|여권~Hộ chiếu|짐~Hành lý|맡기다~Gửi giữ|방~Phòng|열쇠~Chìa khóa',
'체크인하러 왔어요.~Mình đến nhận phòng.|예약하셨어요?~Bạn đã đặt trước chưa?|네, 여기 여권이 있어요.~Rồi ạ, hộ chiếu của mình đây.|방은 오후 세 시부터 이용하실 수 있어요.~Bạn có thể vào phòng từ ba giờ chiều.|그럼 짐을 먼저 맡겨도 돼요?~Vậy mình gửi hành lý trước được không?|네, 여기에 두세요.~Được, bạn để ở đây nhé.')
scene('Mua vé và chọn giờ','부터 · 까지','Dùng 부터 cho mốc bắt đầu, 까지 cho mốc kết thúc. Khi hỏi còn vé, dùng 표가 있어요? hoặc 자리가 남았어요?','Mua hai vé, hỏi giờ khởi hành và chuyển sang chuyến muộn hơn.',
'기차~Tàu hỏa|표~Vé|출발하다~Khởi hành|도착하다~Đến nơi|다음~Tiếp theo|두 장~Hai tấm',
'부산 가는 기차표 있어요?~Có vé tàu đi Busan không ạ?|오전 열 시부터 자리가 있어요.~Từ mười giờ sáng trở đi còn chỗ.|다음 기차는 몇 시에 출발해요?~Chuyến tiếp theo khởi hành mấy giờ?|열한 시 이십 분에 출발해요.~Khởi hành lúc mười một giờ hai mươi.|그걸로 두 장 주세요.~Cho mình hai vé chuyến đó.|네, 창가 자리로 드릴게요.~Vâng, mình sẽ xếp chỗ cạnh cửa sổ.')
scene('Tìm đồ thất lạc','-았/었어요','Kể việc đã xảy ra bằng dạng quá khứ. 보다 thành 봤어요, 잃어버리다 thành 잃어버렸어요, 하다 thành 했어요.','Mô tả màu sắc và đồ vật đã mất, nói nơi bạn nhìn thấy nó lần cuối.',
'지갑~Ví tiền|잃어버리다~Đánh mất|가방~Túi xách|검은색~Màu đen|마지막~Cuối cùng|찾다~Tìm',
'무슨 일이세요?~Bạn cần giúp gì ạ?|지갑을 잃어버렸어요.~Tôi bị mất ví.|어디에서 마지막으로 봤어요?~Lần cuối bạn thấy ví ở đâu?|버스에서 봤어요.~Tôi thấy nó trên xe buýt.|어떤 지갑이에요?~Đó là ví như thế nào?|작은 검은색 지갑이에요.~Một chiếc ví nhỏ màu đen.')

scene('Thói quen mỗi ngày','-고 · 그다음에','Dùng 고 nối các hoạt động. 그다음에 mở đầu câu nói về việc kế tiếp. Với thời điểm cụ thể, thường thêm 에.','Kể ba việc bạn làm vào buổi sáng và giờ bắt đầu làm việc.',
'아침~Buổi sáng|일어나다~Thức dậy|씻다~Rửa ráy|출근하다~Đi làm|보통~Thông thường|그다음에~Sau đó',
'보통 몇 시에 일어나요?~Bạn thường dậy lúc mấy giờ?|아침 일곱 시에 일어나요.~Mình dậy lúc bảy giờ sáng.|일어나서 뭘 해요?~Dậy rồi bạn làm gì?|씻고 아침을 먹어요.~Mình vệ sinh cá nhân rồi ăn sáng.|그다음에 바로 출근해요?~Sau đó bạn đi làm luôn à?|네, 여덟 시에 집에서 나가요.~Ừ, tám giờ mình ra khỏi nhà.')
scene('Sở thích và thể thao','-는 걸 좋아해요','Thêm 는 것 vào thân động từ để nói về một hoạt động. Trong hội thoại, 것을 thường rút thành 걸.','Kể bạn thích tập gì, tập ở đâu và bao nhiêu lần mỗi tuần.',
'취미~Sở thích|운동하다~Tập thể dục|헬스장~Phòng gym|복싱~Quyền Anh|일주일~Một tuần|두 번~Hai lần',
'취미가 뭐예요?~Sở thích của bạn là gì?|운동하는 걸 좋아해요.~Mình thích tập thể thao.|무슨 운동을 해요?~Bạn tập môn gì?|헬스장에서 복싱을 해요.~Mình tập boxing ở phòng gym.|얼마나 자주 가요?~Bạn đi tập thường xuyên không?|일주일에 두 번 가요.~Mình đi hai lần một tuần.')
scene('Rủ bạn đi chơi','-(으)ㄹ까요?','Đề xuất cùng làm gì bằng ㄹ까요 sau nguyên âm, 을까요 sau phụ âm. 가다 thành 갈까요, 먹다 thành 먹을까요.','Rủ một người đi xem phim và thống nhất cả thời gian lẫn địa điểm.',
'주말~Cuối tuần|영화~Phim|영화관~Rạp chiếu phim|약속~Cuộc hẹn|만나다~Gặp|시간~Thời gian',
'이번 주말에 시간 있어요?~Cuối tuần này bạn rảnh không?|네, 토요일에 시간 있어요.~Có, thứ Bảy mình rảnh.|같이 영화 볼까요?~Mình cùng xem phim nhé?|좋아요. 몇 시에 만날까요?~Hay đấy. Mấy giờ mình gặp nhau?|두 시에 영화관 앞에서 만나요.~Hai giờ gặp trước rạp nhé.|네, 그때 봐요.~Được, lúc đó gặp nhé.')
scene('Từ chối và đổi lịch','-아/어서 · 대신','Nêu lý do bằng 아/어서. 바쁘다 thành 바빠서. Để đưa phương án khác, dùng 대신 hoặc hỏi …은/는 어때요?','Xin lỗi vì bận thứ Bảy, đề nghị đổi sang chiều Chủ nhật và xác nhận giờ.',
'바쁘다~Bận|미안하다~Có lỗi, xin lỗi|대신~Thay vào đó|일요일~Chủ nhật|오후~Buổi chiều|괜찮다~Ổn, được',
'토요일에 같이 밥 먹을까요?~Thứ Bảy mình cùng đi ăn nhé?|미안해요. 일이 있어서 못 가요.~Xin lỗi, mình có việc nên không đi được.|그럼 언제 괜찮아요?~Vậy lúc nào bạn rảnh?|대신 일요일 오후는 어때요?~Hay mình đổi sang chiều Chủ nhật?|좋아요. 다섯 시 괜찮아요?~Được đấy. Năm giờ được không?|네, 그때 만나요.~Được, lúc đó gặp nhé.')
scene('Kể về cuối tuần','-지만','Gắn 지만 vào thân từ để nối hai ý tương phản. Có thể gắn sau dấu hiệu quá khứ như 비가 왔지만.','Kể một chuyến đi gần đây, nêu một điểm bất tiện và một điều khiến bạn thích.',
'어제~Hôm qua|공원~Công viên|산책하다~Đi dạo|비가 오다~Trời mưa|사진~Ảnh|즐겁다~Vui vẻ',
'어제 뭐 했어요?~Hôm qua bạn làm gì?|친구하고 공원에 갔어요.~Mình đến công viên với bạn.|비가 오지 않았어요?~Trời không mưa sao?|비가 왔지만 즐거웠어요.~Có mưa nhưng vẫn vui.|사진도 찍었어요?~Bạn có chụp ảnh không?|네, 이 사진 좀 보세요.~Có, xem tấm ảnh này nhé.')
scene('Nhắn tin khi đến muộn','-(으)ㄹ 것 같아요','Dùng mẫu này để diễn đạt dự đoán một cách mềm mại. 늦다 thành 늦을 것 같아요. Với một lời hứa, dùng ㄹ게요 hoặc 을게요.','Báo bạn sẽ muộn mười phút, giải thích và nhờ người kia vào quán trước.',
'늦다~Muộn|기다리다~Chờ|먼저~Trước|연락하다~Liên lạc|도착~Sự đến nơi|지금~Bây giờ',
'지금 어디예요?~Bạn đang ở đâu?|미안해요. 십 분 정도 늦을 것 같아요.~Xin lỗi, chắc mình muộn khoảng mười phút.|무슨 일 있어요?~Có chuyện gì vậy?|버스를 놓쳤어요. 먼저 들어가세요.~Mình lỡ xe buýt. Bạn vào trước nhé.|네, 안에서 기다릴게요.~Ừ, mình đợi bên trong.|도착하면 연락할게요.~Đến nơi mình sẽ nhắn.')


scene('Thử và đổi quần áo','-아/어 보다','Dùng 보다 sau dạng 아/어 để nói làm thử. 입어 봐도 돼요? là cách hỏi xin phép mặc thử.','Hỏi thử áo, nói áo hơi nhỏ và xin đổi sang cỡ lớn hơn.',
'옷~Quần áo|셔츠~Áo sơ mi|입다~Mặc|크다~To, lớn|작다~Nhỏ|사이즈~Kích cỡ',
'이 셔츠 입어 봐도 돼요?~Mình thử áo sơ mi này được không?|네, 저쪽에서 입어 보세요.~Được, bạn thử ở đằng kia nhé.|저한테 조금 작아요.~Áo hơi nhỏ với mình.|더 큰 사이즈로 드릴까요?~Bạn muốn lấy cỡ lớn hơn không?|네, 파란색도 있어요?~Có, còn màu xanh dương không?|네, 잠시만 기다려 주세요.~Có, bạn đợi một lát nhé.')
scene('Nhận hàng ở nhà','-(으)ㄹ까요? · 놓다','놓다 là đặt, để. 어디에 놓을까요? dùng để hỏi người kia muốn mình để đồ ở đâu. Trả lời bằng địa điểm và 놓아 주세요.','Nói bạn đang vắng nhà, hướng dẫn chỗ để hàng và xin tin nhắn xác nhận.',
'택배~Hàng chuyển phát|집~Nhà|문~Cửa|놓다~Đặt, để|문자~Tin nhắn|보내다~Gửi',
'택배 왔습니다. 집에 계세요?~Có hàng giao đến. Anh chị ở nhà không ạ?|지금 밖에 있어요.~Bây giờ tôi đang ở ngoài.|어디에 놓을까요?~Tôi để ở đâu được ạ?|문 앞에 놓아 주세요.~Để trước cửa giúp tôi.|놓고 나서 사진을 보낼까요?~Để xong tôi gửi ảnh nhé?|네, 사진을 문자로 보내 주세요.~Vâng, gửi ảnh qua tin nhắn giúp tôi.')
scene('Mô tả khi không khỏe','부터 · -이/가 아파요','Nêu bộ phận cơ thể với 이/가 아파요. Dùng 부터 để chỉ mốc bắt đầu, như 어제부터.','Mô tả chỗ đau, thời điểm bắt đầu và trả lời câu hỏi về triệu chứng khác.',
'머리~Đầu|목~Cổ, họng|배~Bụng|아프다~Đau|기침~Cơn ho|열~Sốt',
'어디가 아프세요?~Bạn đau ở đâu?|목이 아프고 기침이 나요.~Tôi đau họng và bị ho.|언제부터 아프셨어요?~Bạn bắt đầu đau từ bao giờ?|어제 아침부터 아팠어요.~Từ sáng hôm qua ạ.|열도 나세요?~Bạn có sốt nữa không?|아니요, 열은 없어요.~Không, tôi không sốt.')
scene('Đặt lịch cắt tóc','-게 · -지 말아 주세요','Dùng 게 để biến tính từ thành cách thức, như 짧게. Khi nhờ đừng làm gì, thêm 지 말아 주세요 vào thân động từ.','Hỏi giờ trống, đặt lịch và dặn thợ đừng cắt quá ngắn.',
'미용실~Tiệm làm tóc|머리카락~Tóc|자르다~Cắt|짧다~Ngắn|길다~Dài|앞머리~Tóc mái',
'오늘 머리를 자르고 싶은데요.~Hôm nay mình muốn cắt tóc.|오후 네 시 괜찮으세요?~Bốn giờ chiều được không ạ?|네, 그때 갈게요.~Được, mình sẽ tới lúc đó.|어떻게 잘라 드릴까요?~Bạn muốn cắt thế nào?|너무 짧게 자르지 말아 주세요.~Đừng cắt ngắn quá nhé.|네, 앞머리는 조금만 자를게요.~Vâng, phần mái mình sẽ chỉ tỉa một chút.')
scene('Nhờ sửa đồ trong nhà','-지 않아요 · 못 …','작동하지 않아요 nghĩa là không hoạt động. 못 diễn tả không làm được vì khả năng hoặc hoàn cảnh.','Báo thiết bị nào hỏng, mô tả vấn đề và hẹn giờ sửa.',
'에어컨~Máy điều hòa|고장 나다~Bị hỏng|켜다~Bật|끄다~Tắt|수리하다~Sửa chữa|기사님~Kỹ thuật viên (kính ngữ)',
'무엇을 도와드릴까요?~Tôi giúp gì được cho bạn?|에어컨이 고장 났어요.~Máy điều hòa bị hỏng rồi.|전원이 안 켜져요?~Máy không lên nguồn à?|켜지지만 찬 바람이 안 나와요.~Máy bật được nhưng không có gió lạnh.|내일 오전에 기사님을 보내 드릴까요?~Sáng mai tôi cử kỹ thuật viên đến nhé?|네, 열 시 이후에 와 주세요.~Vâng, vui lòng đến sau mười giờ.')
scene('Tìm và thuê phòng','있나요? · 포함되다','Dùng 있나요? để hỏi xem có thứ gì một cách nhẹ nhàng. 포함돼요? dùng để xác nhận một khoản đã được tính vào giá hay chưa.','Hỏi giá thuê, phí quản lý và đặt giờ xem phòng.',
'방~Phòng|월세~Tiền thuê mỗi tháng|보증금~Tiền đặt cọc|관리비~Phí quản lý|포함되다~Được bao gồm|보다~Xem',
'역 근처에 빈방이 있나요?~Có phòng trống gần ga không ạ?|네, 월세는 오십만 원이에요.~Có, giá thuê là năm trăm nghìn won mỗi tháng.|관리비도 포함돼요?~Đã bao gồm phí quản lý chưa?|아니요, 관리비는 별도예요.~Chưa, phí quản lý tính riêng.|오늘 방을 볼 수 있어요?~Hôm nay tôi có thể xem phòng không?|네, 오후 두 시에 오세요.~Được, hai giờ chiều bạn đến nhé.')

scene('Làm quen với nhóm','-습니다 / -ㅂ니다','Trong các cuộc gặp trang trọng, động từ có thân kết thúc bằng nguyên âm thường thêm ㅂ니다, như 하다 thành 합니다. Với phụ âm, thường thêm 습니다, như 맡다 thành 맡습니다.','Giới thiệu tên, vai trò trong nhóm và mảng kỹ thuật bạn phụ trách.',
'팀~Nhóm|팀장~Trưởng nhóm|담당하다~Phụ trách|개발~Phát triển|백엔드~Backend|서버~Máy chủ',
'안녕하세요. 오늘부터 같이 일하게 된 민수입니다.~Xin chào. Tôi là Minsu, từ hôm nay sẽ làm cùng mọi người.|반갑습니다. 저는 팀장 뚜입니다.~Rất vui được gặp bạn. Tôi là Tú, trưởng nhóm.|어떤 업무를 담당하세요?~Anh phụ trách công việc gì ạ?|백엔드 개발을 담당합니다.~Tôi phụ trách phát triển backend.|앞으로 잘 부탁드립니다.~Mong được anh giúp đỡ trong thời gian tới.|저도 잘 부탁드립니다.~Tôi cũng mong được bạn giúp đỡ.')
scene('Báo cáo tiến độ','-까지 · -(으)ㄹ 예정입니다','Nêu mốc hạn với 까지. Để báo kế hoạch một cách trang trọng, dùng (으)ㄹ 예정입니다 sau thân động từ.','Tóm tắt việc hôm qua, việc hôm nay và thời điểm dự kiến hoàn thành.',
'어제~Hôm qua|오늘~Hôm nay|진행 상황~Tiến độ|완료하다~Hoàn thành|테스트~Kiểm thử|공유하다~Chia sẻ',
'진행 상황을 알려 주세요.~Cho tôi biết tiến độ nhé.|어제 로그인 기능을 완료했습니다.~Hôm qua tôi đã hoàn thành tính năng đăng nhập.|오늘은 어떤 작업을 하세요?~Hôm nay bạn làm việc gì?|오늘은 테스트를 진행할 예정입니다.~Hôm nay tôi dự kiến tiến hành kiểm thử.|결과는 언제 공유할 수 있어요?~Khi nào bạn có thể chia sẻ kết quả?|오후 다섯 시까지 공유하겠습니다.~Tôi sẽ chia sẻ trước hoặc đúng năm giờ chiều.')
scene('Hỏi rõ yêu cầu','-라는 뜻인가요?','Nhắc lại ý bạn hiểu rồi hỏi có đúng không. Sau một yêu cầu như 추가해 주세요, có thể xác nhận bằng 추가하라는 뜻인가요?','Hỏi cần thêm gì, ở màn hình nào và người dùng nào được phép sử dụng.',
'요구 사항~Yêu cầu|화면~Màn hình|버튼~Nút bấm|추가하다~Thêm|관리자~Quản trị viên|사용자~Người dùng',
'요구 사항을 다시 확인해도 될까요?~Tôi xác nhận lại yêu cầu được không ạ?|네, 어떤 부분이 궁금하세요?~Được, bạn muốn hỏi phần nào?|이 화면에 버튼을 추가하라는 뜻인가요?~Ý anh là thêm nút vào màn hình này đúng không?|네, 다운로드 버튼을 추가해 주세요.~Đúng, hãy thêm nút tải xuống.|모든 사용자가 쓸 수 있나요?~Mọi người dùng đều được sử dụng à?|아니요, 관리자만 사용할 수 있어요.~Không, chỉ quản trị viên mới được dùng.')
scene('Báo lỗi phần mềm','-(으)면 · -(으)ㄹ 때','Dùng (으)면 để nêu thao tác dẫn đến lỗi. Với động từ chỉ hành động, (으)ㄹ 때 nêu thời điểm xảy ra vấn đề.','Mô tả thao tác gây lỗi, nơi tái hiện được và thông tin sẽ gửi.',
'오류~Lỗi|발생하다~Phát sinh|누르다~Nhấn|저장하다~Lưu|재현되다~Tái hiện được|로그~Nhật ký hệ thống',
'어떤 오류가 발생했어요?~Đã xảy ra lỗi gì?|저장 버튼을 누르면 화면이 멈춰요.~Khi nhấn nút lưu thì màn hình bị treo.|모바일에서도 재현되나요?~Có tái hiện được trên điện thoại không?|네, 아이폰에서도 같은 문제가 발생해요.~Có, trên iPhone cũng gặp vấn đề tương tự.|로그를 보내 주실 수 있나요?~Bạn gửi nhật ký hệ thống được không?|네, 화면을 캡처해서 같이 보낼게요.~Vâng, tôi sẽ chụp màn hình rồi gửi kèm.')
scene('Xin lùi thời hạn','-기 어렵습니다','Đưa lý do ngắn gọn rồi dùng 기 어렵습니다 để nói khó thực hiện một việc. Đề xuất mốc thay thế bằng 미뤄도 될까요?','Giải thích việc phát sinh, đề xuất hạn mới và hứa cập nhật tiến độ.',
'일정~Lịch trình|마감~Hạn chót|미루다~Lùi lại|수정하다~Chỉnh sửa|추가 작업~Việc phát sinh|내일~Ngày mai',
'오늘까지 수정할 수 있나요?~Có thể sửa xong trong hôm nay không?|추가 작업이 있어서 오늘 끝내기 어렵습니다.~Có việc phát sinh nên khó xong hôm nay.|시간이 얼마나 더 필요하세요?~Bạn cần thêm bao lâu?|마감을 내일 오전까지 미뤄도 될까요?~Có thể lùi hạn đến sáng mai không ạ?|네, 오늘 퇴근 전에 진행 상황을 알려 주세요.~Được, trước khi tan làm hôm nay hãy báo tiến độ nhé.|알겠습니다. 정리해서 보내겠습니다.~Tôi hiểu rồi. Tôi sẽ tổng hợp và gửi.')
scene('Chốt cuộc họp','-기로 하다','Dùng 기로 하다 để nói điều đã thống nhất. 하기로 했습니다 nghĩa là đã quyết định làm. Khi chốt họp, xác nhận người phụ trách và thời hạn.','Đóng vai trưởng nhóm. Nhắc lại quyết định, giao người kiểm thử và hẹn lần cập nhật tiếp theo.',
'회의~Cuộc họp|결정하다~Quyết định|배포하다~Triển khai phần mềm|확인하다~Xác nhận, kiểm tra|회의록~Biên bản họp|금요일~Thứ Sáu',
'오늘 결정한 내용을 정리할까요?~Chúng ta tổng hợp các quyết định hôm nay nhé?|네, 금요일에 배포하기로 했습니다.~Vâng, chúng ta đã thống nhất triển khai vào thứ Sáu.|최종 테스트는 누가 담당하나요?~Ai phụ trách lần kiểm thử cuối?|제가 목요일까지 확인하겠습니다.~Tôi sẽ kiểm tra xong chậm nhất vào thứ Năm.|그럼 회의록을 팀에 공유해 주세요.~Vậy hãy chia sẻ biên bản họp cho nhóm nhé.|네, 회의가 끝나면 바로 보내겠습니다.~Vâng, cuộc họp kết thúc tôi sẽ gửi ngay.')
