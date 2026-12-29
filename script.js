// 活動資料
const events = [
    {
        name: "陶藝手作體驗",
        description: "親手製作獨一無二的陶藝作品～",
        seats: 6,
        deadline: "2027-01-15"
    },
    {
        name: "香皂製作體驗",
        description: "製作專屬自己的手工香皂～",
        seats: 2,
        deadline: "2027-01-20"
    },
    {
        name: "乾燥花體驗",
        description: "製作具有獨特香味的乾燥花～",
        seats: 0,
        deadline: "2026-12-29"
    },
    {
        name: "香氛蠟燭體驗",
        description: "調配自己喜歡的香氛。",
        seats: 4,
        deadline: "2027-01-25"
    },
    {
        name: "羊毛氈體驗",
        description: "製作可愛的羊毛氈動物。",
        seats: 8,
        deadline: "2027-01-30"
    },
    {
        name: "手作小飾品",
        description: "設計獨一無二的飾品。",
        seats: 3,
        deadline: "2026-12-28"
    }
];

// 取得 HTML 元素
const keyword = document.getElementById("keyword");
const availableOnly = document.getElementById("availableOnly");
const eventList = document.getElementById("eventList");
const resultCount = document.getElementById("resultCount");
const bookingToast = document.getElementById("bookingToast");
let toastTimer;

// 判斷是否超過報名截止時間
function isExpired(event) {
    const deadline = new Date(event.deadline + "T23:59:59");
    return new Date() > deadline;
}

// 判斷活動是否可以報名
function isAvailable(event) {
    return event.seats > 0 && !isExpired(event);
}

// 將符合搜尋條件的文字加上醒目的標記
function highlightText(element, text, characters) {
    let buffer = "";
    let highlighted = false;

    function flush() {
        if (!buffer) return;
        if (highlighted) {
            const mark = document.createElement("mark");
            mark.className = "keyword-highlight";
            mark.textContent = buffer;
            element.appendChild(mark);
        } else {
            element.appendChild(document.createTextNode(buffer));
        }
        buffer = "";
    }

    // 將相鄰的命中文字合成同一段標記
    for (const char of text) {
        const matched = characters.includes(char.toLowerCase());
        if (matched !== highlighted) {
            flush();
            highlighted = matched;
        }
        buffer += char;
    }
    flush();
}

// 不使用會中斷畫面的 alert，改為短暫的成功提示
function showBookingToast(event) {
    clearTimeout(toastTimer);
    const message = event.seats === 0
        ? "模擬報名成功！" + event.name + "・已額滿"
        : "模擬報名成功！" + event.name + "・剩餘 " + event.seats + " 人";
    bookingToast.textContent = message;
    bookingToast.classList.add("show");
    toastTimer = setTimeout(() => {
        bookingToast.classList.remove("show");
    }, 3000);
}

// 重新產生活動列表；changedEvent 指定剛完成報名的活動
function render(changedEvent = null) {
    // 取得搜尋關鍵字
    const word = keyword.value.trim().toLowerCase();

    // 將搜尋內容拆成個別文字，去除空白
    const characters = [...word.replace(/\s/g, "")];

    // 篩選符合條件的活動
    const result = events.filter(event => {
        // 合併課程名稱與介紹
        const text = (event.name + event.description).toLowerCase();

        // 只要包含其中一個搜尋文字即可
        const match = characters.length === 0 ||
            characters.some(char => text.includes(char));

        // 同時判斷是否只看可報名活動
        return match &&
            (!availableOnly.checked || isAvailable(event));
    });

    // 清除原有活動卡片
    eventList.replaceChildren();

    // 更新活動數量
    resultCount.textContent = `共 ${result.length} 項活動`;

    // 沒有符合條件的活動
    if (result.length === 0) {
        eventList.textContent = "找不到符合條件的手作活動。";
        return;
    }

    // 逐一建立活動卡片
    result.forEach(event => {
        const card = document.createElement("article");

        // 搜尋命中的字會出現在課程名稱及介紹的黃色標記中
        const title = document.createElement("h3");
        highlightText(title, event.name, characters);
        const description = document.createElement("p");
        highlightText(description, event.description, characters);

        // 將名額數字獨立成 span，以便套用動畫
        const seatsLine = document.createElement("p");
        seatsLine.className = "seats-line";
        const seatsNumber = document.createElement("span");
        seatsNumber.className = "seats-number";
        seatsNumber.textContent = event.seats;
        // V5：名額數字和「人」使用共同的定位容器
        const seatsValue = document.createElement("span");
        seatsValue.className = "seats-value";
        seatsValue.append(seatsNumber, " 人");
        seatsLine.append("剩餘名額：", seatsValue);

        // 只有剛報名的活動會播放數字彈跳及 -1 效果
        if (event === changedEvent) {
            seatsNumber.classList.add("seat-changed");
            const minus = document.createElement("span");
            minus.className = "seat-minus";
            minus.textContent = "−1";
            minus.setAttribute("aria-hidden", "true");
            seatsValue.appendChild(minus);
            minus.addEventListener("animationend", () => minus.remove());
        }

        const deadline = document.createElement("p");
        deadline.textContent = "報名截止：" + event.deadline;
        card.append(title, description, seatsLine, deadline);

        // 建立報名按鈕
        const button = document.createElement("button");
        button.type = "button";

        // 判斷按鈕狀態
        if (event.seats === 0) {
            button.textContent = "已額滿";
            button.disabled = true;
        } else if (isExpired(event)) {
            button.textContent = "已截止";
            button.disabled = true;
        } else {
            button.textContent = "立即報名";
        }

        // 模擬報名
        button.addEventListener("click", () => {
            if (isAvailable(event)) {
                event.seats--;
                render(event);
                showBookingToast(event);
            }
        });

        // 將卡片加入畫面
        card.appendChild(button);
        eventList.appendChild(card);
    });
}

// 監聽搜尋與篩選操作
keyword.addEventListener("input", () => render());
availableOnly.addEventListener("change", () => render());

// 初始化畫面
render();
