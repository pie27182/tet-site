// What the server says in the game's own words, in English.

/** The grades: the server's name, ours, and the least rating. */
export const GRADES = [
    ["초보", "Novice", 0], ["평민(하)", "Citizen 1", 1000], ["평민(중)", "Citizen 2", 3500], ["평민(상)", "Citizen 3", 6000],
    ["중수(하)", "Skilled 1", 8700], ["중수(중)", "Skilled 2", 11600], ["중수(상)", "Skilled 3", 14800],
    ["고수(하)", "Expert 1", 18300], ["고수(중)", "Expert 2", 22000], ["고수(상)", "Expert 3", 26000],
    ["영웅(하)", "Hero 1", 30000], ["영웅(중)", "Hero 2", 32000], ["영웅(상)", "Hero 3", 35400],
    ["지존(하)", "Master 1", 39000], ["지존(중)", "Master 2", 42800], ["지존(상)", "Master 3", 47200],
    ["초인(하)", "Titan 1", 52200], ["초인(중)", "Titan 2", 57600], ["초인(상)", "Titan 3", 63500],
    ["패왕", "Overlord", 70000], ["제왕", "Emperor", 71000], ["마왕", "Demon", 72000],
    ["초급신", "God 1", 73000], ["중급신", "God 2", 74000], ["상급신", "God 3", 76000], ["절대신", "Almighty", 80000],
];

/** Where the grade of this name, or with so much rating, is among them. */
export const gradeAt = (grade) => typeof grade === "number" ? GRADES.findLastIndex(([, , least]) => least <= grade)
    : Math.max(GRADES.findIndex(([name]) => name === grade), 0);

/** The items, where their names in the original were other ones. */
const ITEMS = {
    "자유Club": "Free Club", "로열Club": "Royal Club", "내공 time": "Rating Time", "내공 +1000": "Rating +1000",
    "내공 +2000": "Rating +2000", "내공 back to 0": "Rating Reset", "2009신인상수상자": "Rookie of 2009",
    "모드탐험가": "Mode explorer", "콤보귀신": "Combo ghost", "콤보로먹고사는": "Living on combos", "T스핀의 달인": "T-spin master",
    "1만승기록보유고객님": "10,000 wins", "테트쫌했다.1000승": "1,000 wins", "테트범생이군": "Mr. Tetris scholar",
    "테트범생인걸": "Ms. Tetris scholar", "섹시녀": "Sexy girl", "섹시남": "Sexy guy", "깜찍녀": "Cute girl", "깜찍남": "Cute guy",
    "스마트걸": "Smart girl", "카우보이": "Cowboy", "프리티걸": "Pretty girl", "프리티보이": "Pretty boy", "티맨": "T-Man",
    "포포리": "Popori", "이몽룡": "Mongryong", "성춘향": "Chunhyang", "황금동전": "Golden Coin", "슬롯플러스": "Slot Plus",
    "주사위": "Dice", "우울모드": "Feeling blue", "쉼표G": "Comma G", "내일은축구왕": "Football star", "태극기": "Flag of Korea",
    "T-Spin 달인": "T-spin expert", "하트": "Heart", "테트챔피온": "Tetris champion", "칠전팔기": "Never give up",
    "일반 개근상": "Attendance prize", "특수 개근상": "Grand attendance prize", "커피 한잔의 여유": "A cup of coffee",
    "가나다": "Hangul letters", "골목대장": "Boss of the block", "인기쟁이": "Crowd favourite", "마당발": "Knows everybody",
    "슈퍼스타": "Superstar", "콤보쫌하는": "Good at combos", "솔로인지10년": "Single for 10 years", "솔로천국커플지옥": "Singles' paradise",
    "꽃미남": "Handsome boy", "꽃미녀": "Beautiful girl", "완소볼매": "Simply charming", "남성인권보장위원회": "Men's Rights Committee",
    "신년엔로또맞을": "Next lottery winner", "오프라인": "Offline", "자리비움": "Away", "공부의 신": "God of study",
    "엣지 있는": "On the edge", "간지 좀 흐르는": "Full of style", "새해복많이받으세요": "Happy New Year",
    "새뱃돈으로 차를 산": "New Year millionaire", "쿨하지못해미안해": "Sorry, not cool", "대한민국4강기원": "Korea to the final four",
    "난! NY스타일": "Me? NY style!", "노맵이 좋아": "No map, please", "무조건 아템전!": "Items only!", "절대신": "Almighty",
    "모태평민": "Born a Citizen", "다음판에잘할게": "I win the next one", "테트잉여인증": "Certified idler",
    "마음만은절대신": "Almighty at heart", "가을남자": "Man of autumn", "따라올테면따라와봐": "Catch me if you can", "너를원해": "I want you",
    "실패를 모르는 자": "Knows no failure", "출석의 달인": "Always present", "난 테트만했어": "I only played Tetris",
    "SDF쇼퍼홀릭": "SDF shopaholic", "SDF모범생": "SDF model student", "SDF환경운동가": "SDF ecologist",
    "슈퍼스타 TETRIS": "Superstar TETRIS", "매너 방장": "Polite host", "매너 플레이": "Fair player", "테트가좋아": "I love Tetris",
    "루돌프": "Rudolph", "옥동자": "Golden boy", "옥동녀": "Golden girl", "2010서울디자인한마당": "Seoul Design Fair 2010",
    "출첵이벤트": "Roll call", "TERA매니아": "TERA maniac", "초보운전": "Learner driver", "설날에도 테트리스!": "Tetris at New Year!",
    "room host": "Normal Host", "plus room host": "Plus Host", "unlimited hold": "Tetris Hold", "next": "Tetris Next",
    "private room": "Private Room", "ladder": "Ladder", "nickname change": "Nickname Change",
    "hammer for Happy Cubes": "Happy Cube Hammer", "record eraser": "Record Eraser",
    "four emblem slots": "Emblem Slots (4)", "four title slots": "Title Slots (4)",
};

export const itemName = (name) => ITEMS[name] ?? name;
