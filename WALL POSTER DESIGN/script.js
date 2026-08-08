const canvas = document.getElementById("canvas");

const controls = document.getElementById("controls");

const sizeSlider =
    document.getElementById("sizeSlider");

const sizeValue =
    document.getElementById("sizeValue");

const rotateBtn =
    document.getElementById("rotateBtn");

const duplicateBtn =
    document.getElementById("duplicateBtn");

const deleteBtn =
    document.getElementById("deleteBtn");

const clearAllBtn =
    document.getElementById("clearAllBtn");


let selectedPaper = null;

let paperCounter = 0;

function updateSizeDisplay() {

    if (!selectedPaper) return;

    const scale = parseFloat(selectedPaper.dataset.scale || 1);

    const percent = Math.round(scale * 100);

    if (sizeSlider) {
        sizeSlider.value = percent;
    }

    if (sizeValue) {
        sizeValue.textContent = `${percent}%`;
    }
}


/* =========================================
   SIDEBAR PAPER DRAG
========================================= */

const paperOptions =
    document.querySelectorAll(".paper-option");


paperOptions.forEach(option => {

    option.addEventListener("dragstart", event => {

        event.dataTransfer.setData(
            "text/plain",
            option.dataset.type
        );

        event.dataTransfer.effectAllowed = "copyMove";

    });

});


/* =========================================
   CANVAS DROP
========================================= */

canvas.addEventListener("dragover", event => {

    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';

});


canvas.addEventListener("drop", event => {

    event.preventDefault();


    const type =
        event.dataTransfer.getData("text/plain");


    if (!type) return;


    const rect =
        canvas.getBoundingClientRect();


    const x =
        event.clientX - rect.left;


    const y =
        event.clientY - rect.top;


    createPaper(type, x, y);

});


/* =========================================
   CREATE PAPER
========================================= */

function createPaper(type, x, y) {

    const paper =
        document.createElement("div");


    paper.classList.add(
        "paper",
        type
    );


    paperCounter++;


    paper.dataset.id =
        paperCounter;


    paper.dataset.type =
        type;


    paper.dataset.scale =
        "1";


    paper.dataset.rotation =
        "0";


    if (type === "a4") {

        paper.textContent = "A4";

    } else {

        paper.textContent = "A4 / 4";

    }


    canvas.appendChild(paper);


    paper.style.left =
        `${x}px`;


    paper.style.top =
        `${y}px`;


    paper.style.transform =
        "translate(-50%, -50%)";


    makeDraggable(paper);

    selectPaper(paper);

}


/* =========================================
   SELECT PAPER
========================================= */

function selectPaper(paper) {

    if (selectedPaper) {

        selectedPaper.classList.remove(
            "selected"
        );

    }


    selectedPaper = paper;


    paper.classList.add("selected");


    controls.classList.remove(
        "hidden"
    );


    const scale =
        parseFloat(
            paper.dataset.scale
        );

    paper.dataset.scale = scale;

    updateSizeDisplay();

}


/* =========================================
   PAPER CLICK
========================================= */

canvas.addEventListener("click", event => {

    if (
        event.target.classList.contains(
            "paper"
        )
    ) {

        selectPaper(event.target);

    }

});


/* =========================================
   SIZE
========================================= */

sizeSlider.addEventListener(
    "input",
    () => {

        if (!selectedPaper) return;


        const scale =
            Number(sizeSlider.value) / 100;


        selectedPaper.dataset.scale =
            scale;


        const rotation =
            selectedPaper.dataset.rotation;


        selectedPaper.style.transform =
            `translate(-50%, -50%)
             rotate(${rotation}deg)
             scale(${scale})`;


        const percent = Math.round(Number(sizeSlider.value));

        sizeValue.textContent = `${percent}%`;

    }
);


/* =========================================
   ROTATE
========================================= */

rotateBtn.addEventListener(
    "click",
    () => {

        if (!selectedPaper) return;


        let rotation =
            parseInt(
                selectedPaper.dataset.rotation
            );


        rotation += 90;


        if (rotation >= 360) {

            rotation = 0;

        }


        selectedPaper.dataset.rotation =
            rotation;


        const scale =
            parseFloat(
                selectedPaper.dataset.scale
            );


        selectedPaper.style.transform =
            `translate(-50%, -50%)
             rotate(${rotation}deg)
             scale(${scale})`;

    }
);


/* =========================================
   DRAG PAPER
========================================= */

function makeDraggable(paper) {

    let dragging = false;

    let offsetX = 0;

    let offsetY = 0;


    paper.addEventListener(
        "mousedown",
        event => {

            if (event.button !== 0) return;


            dragging = true;


            paper.classList.add(
                "dragging"
            );


            selectPaper(paper);


            const canvasRect =
                canvas.getBoundingClientRect();


            const paperRect =
                paper.getBoundingClientRect();


            offsetX =
                event.clientX -
                (
                    paperRect.left +
                    paperRect.width / 2
                );


            offsetY =
                event.clientY -
                (
                    paperRect.top +
                    paperRect.height / 2
                );


            event.preventDefault();

        }
    );


    document.addEventListener(
        "mousemove",
        event => {

            if (!dragging) return;


            const canvasRect =
                canvas.getBoundingClientRect();


            let x =
                event.clientX -
                canvasRect.left -
                offsetX;


            let y =
                event.clientY -
                canvasRect.top -
                offsetY;


            /*
                Keep the paper inside
                the white canvas.
            */

            const scale =
                parseFloat(
                    paper.dataset.scale
                );


            const rotation =
                parseInt(
                    paper.dataset.rotation
                );


            let width =
                paper.offsetWidth * scale;


            let height =
                paper.offsetHeight * scale;


            /*
                Swap dimensions when
                landscape.
            */

            if (
                rotation === 90 ||
                rotation === 270
            ) {

                const temp = width;

                width = height;

                height = temp;

            }


            const halfWidth =
                width / 2;


            const halfHeight =
                height / 2;


            x = Math.max(
                halfWidth,
                Math.min(
                    canvas.clientWidth -
                    halfWidth,
                    x
                )
            );


            y = Math.max(
                halfHeight,
                Math.min(
                    canvas.clientHeight -
                    halfHeight,
                    y
                )
            );


            paper.style.left =
                `${x}px`;


            paper.style.top =
                `${y}px`;

        }
    );


    document.addEventListener(
        "mouseup",
        () => {

            if (!dragging) return;


            dragging = false;


            paper.classList.remove(
                "dragging"
            );

        }
    );

}


/* =========================================
   DELETE
========================================= */

deleteBtn.addEventListener(
    "click",
    () => {

        if (!selectedPaper) return;


        selectedPaper.remove();


        selectedPaper = null;


        controls.classList.add(
            "hidden"
        );

    }
);


/* Clear all papers from the canvas */
clearAllBtn.addEventListener(
    "click",
    () => {

        const papers = canvas.querySelectorAll('.paper');

        if (!papers || papers.length === 0) return;

        papers.forEach(p => p.remove());

        selectedPaper = null;

        controls.classList.add('hidden');

    }
);


/* =========================================
   DUPLICATE
========================================= */

duplicateBtn.addEventListener(
    "click",
    () => {

        if (!selectedPaper) return;


        const type =
            selectedPaper.dataset.type;


        const scale =
            selectedPaper.dataset.scale;


        const rotation =
            selectedPaper.dataset.rotation;


        const left =
            parseFloat(
                selectedPaper.style.left
            );


        const top =
            parseFloat(
                selectedPaper.style.top
            );


        createPaper(
            type,
            left + 30,
            top + 30
        );


        /*
            Copy size
        */

        selectedPaper.dataset.scale =
            scale;


        /*
            Copy rotation
        */

        selectedPaper.dataset.rotation =
            rotation;


        selectedPaper.style.transform =
            `translate(-50%, -50%)
             rotate(${rotation}deg)
             scale(${scale})`;


        sizeSlider.value =
            parseFloat(scale) * 100;


        sizeValue.textContent =
            Math.round(
                parseFloat(scale) * 100
            ) + "%";

    }
);


/* =========================================
   CLICK EMPTY CANVAS
========================================= */

canvas.addEventListener(
    "mousedown",
    event => {

        if (event.target === canvas) {

            if (selectedPaper) {

                selectedPaper.classList.remove(
                    "selected"
                );

            }


            selectedPaper = null;


            controls.classList.add(
                "hidden"
            );

        }

    }
);