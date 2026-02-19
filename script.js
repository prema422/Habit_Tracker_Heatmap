const heatmap = document.getElementById("heatmap");
const totalCount = document.getElementById("totalCount");
const currentStreak = document.getElementById("currentStreak");
const longestStreak = document.getElementById("longestStreak");
const completionRate = document.getElementById("completionRate");
const monthLabels = document.getElementById("monthLabels");
const tooltip = document.getElementById("tooltip");

let habitData = JSON.parse(localStorage.getItem("habitData")) || {};

function generateDays(){
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - 179);

    let currentMonth = "";
    const months = [];

    for(let i=0;i<180;i++){
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        const dateStr = date.toISOString().split("T")[0];
        const monthName = date.toLocaleDateString('en-US',{month:'short'});

        if(monthName !== currentMonth){
            currentMonth = monthName;
            months.push({month:monthName,index:i});
        }

        const div = document.createElement("div");
        div.className = "day";
        div.dataset.date = dateStr;

        const level = habitData[dateStr] || 0;
        if(level > 0) div.dataset.level = level;

        div.addEventListener("click",() => toggleDay(dateStr,div));
        div.addEventListener("mouseenter",(e) => showTooltip(e,dateStr,level));
        div.addEventListener("mouseleave",hideTooltip);

        heatmap.appendChild(div);
    }

    generateMonthLabels(months);
    updateStats();
}

function generateMonthLabels(months){
    months.forEach(m => {
        const label = document.createElement("div");
        label.className = "month-label";
        label.textContent = m.month;
        label.style.gridColumn = `span ${30/months.length}`;
        monthLabels.appendChild(label);
    });
}

function toggleDay(dateStr,element){
    const currentLevel = habitData[dateStr] || 0;
    const newLevel = currentLevel < 4 ? currentLevel + 1 : 0;

    if(newLevel === 0){
        delete habitData[dateStr];
        delete element.dataset.level;
    } else {
        habitData[dateStr] = newLevel;
        element.dataset.level = newLevel;
    }

    localStorage.setItem("habitData",JSON.stringify(habitData));
    updateStats();
}

function showTooltip(e,dateStr,level){
    const date = new Date(dateStr);
    const formatted = date.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
    tooltip.textContent = `${formatted} - Level ${level}`;
    tooltip.style.left = e.pageX + 10 + "px";
    tooltip.style.top = e.pageY - 30 + "px";
    tooltip.classList.add("show");
}

function hideTooltip(){
    tooltip.classList.remove("show");
}

function updateStats(){
    const total = Object.keys(habitData).length;
    totalCount.textContent = total;

    const streaks = calculateStreaks();
    currentStreak.textContent = streaks.current;
    longestStreak.textContent = streaks.longest;

    const rate = ((total / 180) * 100).toFixed(0);
    completionRate.textContent = rate + "%";
}

function calculateStreaks(){
    const dates = Object.keys(habitData).sort();
    let current = 0, longest = 0, temp = 0;
    const today = new Date().toISOString().split("T")[0];

    for(let i=0;i<dates.length;i++){
        if(i === 0 || isConsecutive(dates[i-1],dates[i])){
            temp++;
        } else {
            longest = Math.max(longest,temp);
            temp = 1;
        }
    }

    longest = Math.max(longest,temp);

    if(dates.length > 0 && (dates[dates.length-1] === today || isConsecutive(dates[dates.length-1],today))){
        current = temp;
    }

    return {current,longest};
}

function isConsecutive(date1,date2){
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    return (d2 - d1) === 86400000;
}

function clearData(){
    if(confirm("Are you sure you want to reset all data?")){
        habitData = {};
        localStorage.removeItem("habitData");
        location.reload();
    }
}

generateDays();
