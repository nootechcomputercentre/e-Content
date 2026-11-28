const params=new URLSearchParams(location.search),num=Math.max(1,Math.min(8,Number(params.get('c'))||1));let quizData=[],answers=[];const $=s=>document.querySelector(s);
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
// Create and load a Ruffle Flash player.
function loadFlashActivity(container, swfPath) {
    if (!window.RufflePlayer) {
        container.textContent =
            "The Flash player could not be loaded. Please refresh the page.";
        return;
    }

    const ruffle = window.RufflePlayer.newest();
    const player = ruffle.createPlayer();

    player.style.width = "100%";
    player.style.height = "480px";
    player.style.display = "block";

    container.appendChild(player);

    // Load the original SWF activity.
    player.load(swfPath).catch(error => {
        console.error("Ruffle activity error:", error);

        container.innerHTML =
            '<p class="legacy">' +
            'This Flash activity could not be loaded. ' +
            'Please try again later.' +
            '</p>';
    });
}
Promise.all([fetch(`data/chapter${String(num).padStart(2,'0')}.json`).then(r=>r.json()),fetch('data/quizzes.json').then(r=>r.json())]).then(([chapter,quizzes])=>{document.title=chapter.title+' · English Computer Learning';$('#chapterTitle').textContent=chapter.title;$('#crumb').textContent=chapter.title;$('#chapterSummary').textContent=`Chapter ${num} · ${chapter.sections.length} lesson sections`;const body=$('#lessonBody');chapter.sections.forEach((s,si)=>{const sec=document.createElement('section');sec.className='lesson-section';sec.innerHTML=`<h2>${esc(s.title)}</h2>`;s.topics.forEach((t,ti)=>{const topic=document.createElement('article');topic.className='topic';topic.innerHTML=`${t.title&&t.title!==s.title?`<h3>${esc(t.title)}</h3>`:''}<div>${t.html}</div>

${t.legacy_media ? `
    <div class="flash-activity">
        <h4>Interactive Activity</h4>

        <div class="flash-player"
             data-swf="${esc(t.legacy_media)}">
            <p class="legacy">

            // Load the Flash activity, if this lesson contains one.
const flashContainer = topic.querySelector(".flash-player");

if (flashContainer) {
    const swfPath = flashContainer.dataset.swf;

    loadFlashActivity(flashContainer, swfPath);
}


                Loading interactive activity...
            </p>
        </div>
    </div>
` : ''}
