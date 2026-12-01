const imageInput = document.getElementById("imageInput");
const chooseButton = document.getElementById("chooseButton");
const uploadAnother = document.getElementById("uploadAnother");
const removeButton = document.getElementById("removeButton");
const previewWrap = document.getElementById("previewWrap");
const uploadEmpty = document.getElementById("uploadEmpty");
const imagePreview = document.getElementById("imagePreview");
const predictButton = document.getElementById("predictButton");
const uploadPanel = document.getElementById("uploadPanel");
const errorMessage = document.getElementById("errorMessage");
const resultEmpty = document.getElementById("resultEmpty");
const resultContent = document.getElementById("resultContent");
const diseaseName = document.getElementById("diseaseName");
const confidenceValue = document.getElementById("confidenceValue");
const confidenceBar = document.getElementById("confidenceBar");
const probabilityList = document.getElementById("probabilityList");

chooseButton.addEventListener("click", () => imageInput.click());
uploadAnother.addEventListener("click", resetUpload);
removeButton.addEventListener("click", resetUpload);

imageInput.addEventListener("change", () => {
    if (imageInput.files.length) showPreview(imageInput.files[0]);
});

["dragenter", "dragover"].forEach((eventName) => {
    uploadPanel.addEventListener(eventName, (event) => {
        event.preventDefault();
        uploadPanel.classList.add("dragging");
    });
});
["dragleave", "drop"].forEach((eventName) => {
    uploadPanel.addEventListener(eventName, (event) => {
        event.preventDefault();
        uploadPanel.classList.remove("dragging");
    });
});
uploadPanel.addEventListener("drop", (event) => {
    const file = event.dataTransfer.files[0];
    if (!file) return;
    if (!["image/jpeg", "image/png"].includes(file.type)) {
        errorMessage.textContent = "Only JPG, JPEG, and PNG images are allowed.";
        return;
    }
    showPreview(file);
    const transfer = new DataTransfer();
    transfer.items.add(file);
    imageInput.files = transfer.files;
});

function showPreview(file) {
    errorMessage.textContent = "";
    const reader = new FileReader();
    reader.onload = (event) => {
        imagePreview.src = event.target.result;
        uploadEmpty.hidden = true;
        previewWrap.hidden = false;
        predictButton.disabled = false;
    };
    reader.readAsDataURL(file);
}

function resetUpload() {
    imageInput.value = "";
    imagePreview.removeAttribute("src");
    previewWrap.hidden = true;
    uploadEmpty.hidden = false;
    predictButton.disabled = true;
    predictButton.textContent = "Predict Disease";
    resultContent.hidden = true;
    resultEmpty.hidden = false;
    errorMessage.textContent = "";
}

predictButton.addEventListener("click", async () => {
    if (!imageInput.files.length) return;
    const formData = new FormData();
    formData.append("image", imageInput.files[0]);
    predictButton.disabled = true;
    predictButton.textContent = "Analyzing...";
    errorMessage.textContent = "";

    try {
        const response = await fetch("/api/predict", { method: "POST", body: formData });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Prediction failed.");

        diseaseName.textContent = data.disease.replaceAll("_", " ");
        confidenceValue.textContent = `${data.confidence.toFixed(2)}%`;
        confidenceBar.style.width = `${data.confidence}%`;
        probabilityList.innerHTML = "";

        data.top_predictions.forEach((item) => {
            const row = document.createElement("div");
            row.className = "probability-item";
            const name = document.createElement("span");
            name.textContent = item.name.replaceAll("_", " ");
            const value = document.createElement("strong");
            value.textContent = `${item.probability.toFixed(2)}%`;
            row.append(name, value);
            probabilityList.appendChild(row);
        });

        resultEmpty.hidden = true;
        resultContent.hidden = false;
    } catch (error) {
        errorMessage.textContent = error.message;
    } finally {
        predictButton.disabled = false;
        predictButton.textContent = "Predict Disease";
    }
});

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
menuToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});
