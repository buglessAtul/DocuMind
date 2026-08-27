/* ============================================================
   DOCUMIND
   Frontend application logic
============================================================ */


/* ============================================================
   DOM
============================================================ */

const sidebar =
    document.getElementById("sidebar");

const collapseBtn =
    document.getElementById("collapseBtn");

const mobileMenu =
    document.getElementById("mobileMenu");

const brandBtn =
    document.getElementById("brandBtn");

const homeBtn =
    document.getElementById("homeBtn");

const newChatBtn =
    document.getElementById("newChatBtn");

const documentsBtn =
    document.getElementById("documentsBtn");

const historyBtn =
    document.getElementById("historyBtn");

const bookmarksBtn =
    document.getElementById("bookmarksBtn");

const themeBtn =
    document.getElementById("themeBtn");

const topThemeBtn =
    document.getElementById("topThemeBtn");

const helpBtn =
    document.getElementById("helpBtn");


const uploadView =
    document.getElementById("uploadView");

const chatView =
    document.getElementById("chatView");

const historyView =
    document.getElementById("historyView");

const bookmarksView =
    document.getElementById("bookmarksView");


const greetingText =
    document.getElementById("greetingText");


const dropZone =
    document.getElementById("dropZone");

const pdfInput =
    document.getElementById("pdfInput");

const selectedFile =
    document.getElementById("selectedFile");

const fileName =
    document.getElementById("fileName");

const fileSize =
    document.getElementById("fileSize");

const removeFileBtn =
    document.getElementById("removeFileBtn");


const uploadBtn =
    document.getElementById("uploadBtn");

const processBtn =
    document.getElementById("processBtn");

const uploadStatus =
    document.getElementById("uploadStatus");


const questionInput =
    document.getElementById("questionInput");

const askBtn =
    document.getElementById("askBtn");

const messages =
    document.getElementById("messages");


const clearChatBtn =
    document.getElementById("clearChatBtn");

const attachBtn =
    document.getElementById("attachBtn");


const sidebarFileName =
    document.getElementById("sidebarFileName");

const sidebarFileMeta =
    document.getElementById("sidebarFileMeta");

const sidebarCheck =
    document.getElementById("sidebarCheck");


const changeDocumentBtn =
    document.getElementById("changeDocumentBtn");

const changeDocumentMain =
    document.getElementById("changeDocumentMain");


const documentBarName =
    document.getElementById("documentBarName");

const documentBarStatus =
    document.getElementById("documentBarStatus");


const historyList =
    document.getElementById("historyList");

const bookmarksList =
    document.getElementById("bookmarksList");


const toast =
    document.getElementById("toast");


/* LOGIN */

const loginModal =
    document.getElementById("loginModal");

const nameInput =
    document.getElementById("nameInput");

const loginBtn =
    document.getElementById("loginBtn");

const closeLoginBtn =
    document.getElementById("closeLoginBtn");

const sidebarUserBtn =
    document.getElementById("sidebarUserBtn");

const topAvatar =
    document.getElementById("topAvatar");

const sidebarAvatar =
    document.getElementById("sidebarAvatar");

const sidebarUserName =
    document.getElementById("sidebarUserName");


/* ============================================================
   STATE
============================================================ */

let selectedPdf = null;

let documentProcessed = false;


/*
 * Each chat is now a session.
 *
 * Example:
 *
 * {
 *   id: "...",
 *   title: "Train details",
 *   document: "ticket.pdf",
 *   createdAt: 123456,
 *   messages: [
 *      {
 *          question: "...",
 *          answer: "..."
 *      }
 *   ]
 * }
 */

let chats =
    JSON.parse(
        localStorage.getItem(
            "documind_chats"
        ) || "[]"
    );


let currentChat = null;


/* ============================================================
   GREETING
============================================================ */

function updateGreeting() {

    const hour =
        new Date().getHours();


    let greeting =
        "Good morning";


    if (
        hour >= 12 &&
        hour < 17
    ) {

        greeting =
            "Good afternoon";
    }


    if (hour >= 17) {

        greeting =
            "Good evening";
    }


    const name =
        localStorage.getItem(
            "documind_user_name"
        );


    if (name) {

        greetingText.textContent =
            `${greeting}, ${name}! 👋`;

    } else {

        greetingText.textContent =
            `${greeting}! 👋`;
    }
}


updateGreeting();


/* ============================================================
   USER
============================================================ */

function updateUserUI() {

    const name =
        localStorage.getItem(
            "documind_user_name"
        );


    if (!name) {

        sidebarUserName.textContent =
            "Guest User";

        sidebarAvatar.textContent =
            "G";

        topAvatar.textContent =
            "G";

        return;
    }


    const letter =
        name
            .charAt(0)
            .toUpperCase();


    sidebarUserName.textContent =
        name;

    sidebarAvatar.textContent =
        letter;

    topAvatar.textContent =
        letter;
}


updateUserUI();


/* ============================================================
   LOGIN
============================================================ */

function openLogin() {

    loginModal.hidden =
        false;


    nameInput.value =
        localStorage.getItem(
            "documind_user_name"
        ) || "";


    setTimeout(
        () => nameInput.focus(),
        50
    );
}


function closeLogin() {

    loginModal.hidden =
        true;
}


function saveUserName() {

    const name =
        nameInput.value.trim();


    if (!name) {

        showToast(
            "Please enter your name."
        );

        return;
    }


    localStorage.setItem(
        "documind_user_name",
        name
    );


    updateGreeting();

    updateUserUI();

    closeLogin();

    showToast(
        `Welcome, ${name}!`
    );
}


loginBtn.addEventListener(
    "click",
    saveUserName
);


nameInput.addEventListener(
    "keydown",
    event => {

        if (event.key === "Enter") {

            saveUserName();
        }
    }
);


closeLoginBtn.addEventListener(
    "click",
    closeLogin
);


sidebarUserBtn.addEventListener(
    "click",
    openLogin
);


topAvatar.addEventListener(
    "click",
    openLogin
);


/* ============================================================
   TOAST
============================================================ */

let toastTimer;


function showToast(message) {

    toast.textContent =
        message;


    toast.classList.add(
        "show"
    );


    clearTimeout(
        toastTimer
    );


    toastTimer =
        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            1800
        );
}


/* ============================================================
   STATUS
============================================================ */

function setStatus(
    message,
    type = ""
) {

    uploadStatus.textContent =
        message;

    uploadStatus.className =
        "status";


    if (type) {

        uploadStatus.classList.add(
            type
        );
    }
}


/* ============================================================
   ESCAPE HTML
============================================================ */

function escapeHtml(text) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text || "";


    return div.innerHTML;
}


/* ============================================================
   FILE SIZE
============================================================ */

function formatFileSize(bytes) {

    if (bytes < 1024) {

        return `${bytes} B`;
    }


    if (
        bytes <
        1024 * 1024
    ) {

        return `${(
            bytes / 1024
        ).toFixed(1)} KB`;
    }


    return `${(
        bytes /
        (1024 * 1024)
    ).toFixed(2)} MB`;
}


/* ============================================================
   PDF
============================================================ */

function isPdf(file) {

    return (
        file &&
        (
            file.type ===
                "application/pdf" ||

            file.name
                .toLowerCase()
                .endsWith(".pdf")
        )
    );
}


/* ============================================================
   VIEW MANAGEMENT
============================================================ */

function hideAllViews() {

    uploadView.hidden =
        true;

    chatView.hidden =
        true;

    historyView.hidden =
        true;

    bookmarksView.hidden =
        true;
}


function setActiveNav(button) {

    document
        .querySelectorAll(
            ".nav-item"
        )
        .forEach(
            item => {

                item.classList.remove(
                    "active"
                );
            }
        );


    button.classList.add(
        "active"
    );
}


function closeMobileSidebar() {

    sidebar.classList.remove(
        "mobile-open"
    );
}


/* ============================================================
   HOME
============================================================ */

/*
 * Home ALWAYS means:
 *
 * "Start from the Home screen."
 *
 * It does NOT reopen an old chat.
 */

function showHome() {

    hideAllViews();

    uploadView.hidden =
        false;


    setActiveNav(
        homeBtn
    );


    closeMobileSidebar();


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


homeBtn.addEventListener(
    "click",
    showHome
);


brandBtn.addEventListener(
    "click",
    showHome
);


/* ============================================================
   DOCUMENTS
============================================================ */

documentsBtn.addEventListener(
    "click",
    () => {

        hideAllViews();

        uploadView.hidden =
            false;

        setActiveNav(
            documentsBtn
        );

        closeMobileSidebar();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
);


/* ============================================================
   NEW CHAT
============================================================ */

/*
 * NEW CHAT means a completely new conversation.
 *
 * Existing document is removed.
 * User MUST upload another document.
 */

newChatBtn.addEventListener(
    "click",
    startNewChat
);


function startNewChat() {

    currentChat =
        null;


    documentProcessed =
        false;


    selectedPdf =
        null;


    pdfInput.value =
        "";


    selectedFile.hidden =
        true;


    processBtn.disabled =
        true;


    uploadBtn.disabled =
        false;


    questionInput.value =
        "";


    messages.innerHTML = `

        <div class="chat-empty">

            <div class="chat-empty-icon">
                ✦
            </div>

            <h3>
                Upload a new document
            </h3>

            <p>
                This is a fresh chat. Choose a PDF to begin.
            </p>

        </div>
    `;


    sidebarFileName.textContent =
        "No document";


    sidebarFileMeta.textContent =
        "Upload a PDF to begin";


    sidebarCheck.hidden =
        true;


    documentBarName.textContent =
        "No document";


    documentBarStatus.textContent =
        "Waiting for document";


    hideAllViews();

    uploadView.hidden =
        false;


    setActiveNav(
        newChatBtn
    );


    closeMobileSidebar();


    setStatus("");


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });


    showToast(
        "New chat started"
    );
}


/* ============================================================
   HISTORY
============================================================ */

historyBtn.addEventListener(
    "click",
    () => {

        hideAllViews();

        historyView.hidden =
            false;

        setActiveNav(
            historyBtn
        );

        renderHistory();

        closeMobileSidebar();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
);


function saveChats() {

    localStorage.setItem(
        "documind_chats",
        JSON.stringify(chats)
    );
}


function createChat(documentName) {

    const chat = {

        id:
            `${Date.now()}-${Math.random()
                .toString(36)
                .slice(2)}`,

        title:
            "New document chat",

        document:
            documentName ||
            "Document",

        createdAt:
            Date.now(),

        messages: []
    };


    chats.unshift(
        chat
    );


    currentChat =
        chat;


    saveChats();

    return chat;
}


/* ============================================================
   HISTORY RENDER
============================================================ */

function renderHistory() {

    if (!chats.length) {

        historyList.innerHTML = `

            <div class="empty-panel">

                <div class="empty-panel-icon">
                    ◷
                </div>

                <p>
                    No chats yet.
                </p>

            </div>
        `;

        return;
    }


    historyList.innerHTML =
        chats
            .map(
                chat => {

                    const title =
                        chat.title ||
                        "Untitled chat";


                    const documentName =
                        chat.document ||
                        "Document";


                    const messageCount =
                        chat.messages
                            ? chat.messages.length
                            : 0;


                    const body =
                        chat.messages &&
                        chat.messages.length
                            ?
                            chat.messages
                                .map(
                                    item => `

                                        <div class="history-message">

                                            <div class="history-question">
                                                ${escapeHtml(
                                                    item.question
                                                )}
                                            </div>

                                            <div class="history-answer">
                                                ${escapeHtml(
                                                    item.answer
                                                )}
                                            </div>

                                        </div>
                                    `
                                )
                                .join("")
                            :
                            `
                                <div class="history-message">

                                    <div class="history-answer">
                                        No questions asked in this chat yet.
                                    </div>

                                </div>
                            `;


                    return `

                        <div
                            class="history-chat"
                            data-chat-id="${chat.id}"
                        >

                            <button
                                class="history-chat-header"
                                type="button"
                            >

                                <span class="history-chat-icon">
                                    ✦
                                </span>


                                <span class="history-chat-title">

                                    <span class="history-chat-name">
                                        ${escapeHtml(title)}
                                    </span>

                                    <span class="history-chat-document">
                                        ${escapeHtml(documentName)}
                                        ·
                                        ${messageCount}
                                        ${messageCount === 1 ? "question" : "questions"}
                                    </span>

                                </span>


                                <span class="history-chevron">
                                    ›
                                </span>

                            </button>


                            <div class="history-chat-body">
                                ${body}
                            </div>

                        </div>
                    `;
                }
            )
            .join("");


    document
        .querySelectorAll(
            ".history-chat-header"
        )
        .forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        const parent =
                            button.closest(
                                ".history-chat"
                            );


                        parent.classList.toggle(
                            "open"
                        );
                    }
                );
            }
        );
}


/* ============================================================
   BOOKMARKS
============================================================ */

let bookmarks =
    JSON.parse(
        localStorage.getItem(
            "documind_bookmarks"
        ) || "[]"
    );


bookmarksBtn.addEventListener(
    "click",
    () => {

        hideAllViews();

        bookmarksView.hidden =
            false;

        setActiveNav(
            bookmarksBtn
        );

        renderBookmarks();

        closeMobileSidebar();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }
);


function saveBookmark(answer) {

    const exists =
        bookmarks.some(
            item =>
                item.answer === answer
        );


    if (exists) {
        return;
    }


    bookmarks.unshift({

        answer:
            answer,

        createdAt:
            Date.now()
    });


    bookmarks =
        bookmarks.slice(
            0,
            50
        );


    localStorage.setItem(
        "documind_bookmarks",
        JSON.stringify(bookmarks)
    );
}


function renderBookmarks() {

    if (!bookmarks.length) {

        bookmarksList.innerHTML = `

            <div class="empty-panel">

                <div class="empty-panel-icon">
                    ♡
                </div>

                <p>
                    No bookmarked answers yet.
                </p>

            </div>
        `;

        return;
    }


    bookmarksList.innerHTML =
        bookmarks
            .map(
                item => `

                    <div class="history-chat">

                        <div class="history-chat-body"
                             style="display:block">

                            <div class="history-answer">
                                ${escapeHtml(
                                    item.answer
                                )}
                            </div>

                        </div>

                    </div>
                `
            )
            .join("");
}


/* ============================================================
   SIDEBAR COLLAPSE
============================================================ */

collapseBtn.addEventListener(
    "click",
    () => {

        const collapsed =
            sidebar.classList.toggle(
                "collapsed"
            );


        collapseBtn.textContent =
            collapsed
                ? "›"
                : "‹";


        collapseBtn.title =
            collapsed
                ? "Open sidebar"
                : "Collapse sidebar";


        collapseBtn.setAttribute(
            "aria-label",
            collapsed
                ? "Open sidebar"
                : "Collapse sidebar"
        );


        localStorage.setItem(
            "documind_sidebar",
            collapsed
                ? "collapsed"
                : "open"
        );
    }
);


if (
    localStorage.getItem(
        "documind_sidebar"
    ) === "collapsed"
) {

    sidebar.classList.add(
        "collapsed"
    );

    collapseBtn.textContent =
        "›";

    collapseBtn.title =
        "Open sidebar";
}


/* ============================================================
   MOBILE SIDEBAR
============================================================ */

mobileMenu.addEventListener(
    "click",
    () => {

        sidebar.classList.toggle(
            "mobile-open"
        );
    }
);


/* ============================================================
   FILE SELECTION
============================================================ */

function selectFile(file) {

    if (!isPdf(file)) {

        showToast(
            "Please select a PDF file."
        );

        return;
    }


    selectedPdf =
        file;


    fileName.textContent =
        file.name;


    fileSize.textContent =
        formatFileSize(
            file.size
        );


    selectedFile.hidden =
        false;


    processBtn.disabled =
        true;


    setStatus(
        "PDF selected. Click Upload PDF to continue.",
        "loading"
    );
}


pdfInput.addEventListener(
    "change",
    () => {

        const file =
            pdfInput.files[0];


        if (file) {

            selectFile(file);
        }
    }
);


/* Upload card */

dropZone.addEventListener(
    "click",
    () => {

        pdfInput.click();
    }
);


/* Drag */

dropZone.addEventListener(
    "dragover",
    event => {

        event.preventDefault();

        dropZone.classList.add(
            "dragover"
        );
    }
);


dropZone.addEventListener(
    "dragleave",
    () => {

        dropZone.classList.remove(
            "dragover"
        );
    }
);


dropZone.addEventListener(
    "drop",
    event => {

        event.preventDefault();

        dropZone.classList.remove(
            "dragover"
        );


        const file =
            event.dataTransfer.files[0];


        if (file) {

            selectFile(file);
        }
    }
);


/* Remove */

removeFileBtn.addEventListener(
    "click",
    event => {

        event.stopPropagation();


        selectedPdf =
            null;


        pdfInput.value =
            "";


        selectedFile.hidden =
            true;


        processBtn.disabled =
            true;


        setStatus("");
    }
);


/* ============================================================
   UPLOAD
============================================================ */

uploadBtn.addEventListener(
    "click",
    async event => {

        event.stopPropagation();


        if (!selectedPdf) {

            setStatus(
                "Please choose a PDF file first.",
                "error"
            );

            return;
        }


        const formData =
            new FormData();


        formData.append(
            "file",
            selectedPdf
        );


        uploadBtn.disabled =
            true;

        processBtn.disabled =
            true;


        setStatus(
            "Uploading document...",
            "loading"
        );


        try {

            const response =
                await fetch(
                    "/upload",
                    {
                        method: "POST",
                        body: formData
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                setStatus(
                    data.error ||
                        "Upload failed.",
                    "error"
                );

                return;
            }


            sidebarFileName.textContent =
                selectedPdf.name;


            sidebarFileMeta.textContent =
                `${formatFileSize(
                    selectedPdf.size
                )} · Uploaded`;


            sidebarCheck.hidden =
                true;


            setStatus(
                "✓ Document uploaded. Process it to start chatting.",
                "success"
            );


            processBtn.disabled =
                false;


            showToast(
                "Document uploaded"
            );

        } catch (error) {

            console.error(error);


            setStatus(
                "Could not reach the server.",
                "error"
            );

        } finally {

            uploadBtn.disabled =
                false;
        }
    }
);


/* ============================================================
   PROCESS
============================================================ */

processBtn.addEventListener(
    "click",
    async event => {

        event.stopPropagation();


        processBtn.disabled =
            true;

        uploadBtn.disabled =
            true;


        setStatus(
            "Processing document... Extracting text, creating chunks and embeddings.",
            "loading"
        );


        try {

            const response =
                await fetch(
                    "/process",
                    {
                        method: "POST"
                    }
                );


            const data =
                await response.json();


            if (!response.ok) {

                setStatus(
                    data.error ||
                        "Processing failed.",
                    "error"
                );


                processBtn.disabled =
                    false;

                uploadBtn.disabled =
                    false;

                return;
            }


            documentProcessed =
                true;


            /*
             * Create a NEW chat session only
             * after the document has successfully
             * been processed.
             */

            currentChat =
                createChat(
                    selectedPdf
                        ? selectedPdf.name
                        : "Document"
                );


            currentChat.title =
                createChatTitle(
                    selectedPdf
                        ? selectedPdf.name
                        : "Document"
                );


            saveChats();


            sidebarFileMeta.textContent =
                `${data.chunk_count} chunks · Ready`;


            sidebarCheck.hidden =
                false;


            documentBarName.textContent =
                selectedPdf
                    ? selectedPdf.name
                    : "Document";


            documentBarStatus.textContent =
                `✓ Ready · ${data.chunk_count} chunks`;


            uploadView.hidden =
                true;

            chatView.hidden =
                false;


            setActiveNav(
                homeBtn
            );


            messages.innerHTML = `

                <div class="chat-empty">

                    <div class="chat-empty-icon">
                        ✦
                    </div>

                    <h3>
                        Your document is ready
                    </h3>

                    <p>
                        Ask your first question below.
                    </p>

                </div>
            `;


            setStatus(
                `✓ Document processed successfully. ${data.chunk_count} chunks created.`,
                "success"
            );


            showToast(
                "Document is ready"
            );


            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });


            questionInput.focus();

        } catch (error) {

            console.error(error);


            setStatus(
                "Could not reach the server.",
                "error"
            );


            processBtn.disabled =
                false;

            uploadBtn.disabled =
                false;
        }
    }
);


/* ============================================================
   CHAT TITLE
============================================================ */

function createChatTitle(
    documentName
) {

    const cleanName =
        documentName
            .replace(
                /\.pdf$/i,
                ""
            )
            .replace(
                /[_-]+/g,
                " "
            )
            .trim();


    if (cleanName) {

        return cleanName;
    }


    return "New document chat";
}


/* ============================================================
   ASK
============================================================ */

askBtn.addEventListener(
    "click",
    askQuestion
);


questionInput.addEventListener(
    "keydown",
    event => {

        if (
            event.key === "Enter"
        ) {

            event.preventDefault();

            askQuestion();
        }
    }
);


async function askQuestion() {

    const question =
        questionInput.value.trim();


    if (!question) {

        questionInput.focus();

        return;
    }


    if (!documentProcessed) {

        showToast(
            "Please upload and process a document first."
        );

        return;
    }


    /*
     * If for some reason currentChat
     * doesn't exist, create it.
     */

    if (!currentChat) {

        currentChat =
            createChat(
                selectedPdf
                    ? selectedPdf.name
                    : "Document"
            );
    }


    const empty =
        messages.querySelector(
            ".chat-empty"
        );


    if (empty) {

        empty.remove();
    }


    addUserMessage(
        question
    );


    questionInput.value =
        "";


    askBtn.disabled =
        true;


    const thinkingId =
        addThinkingMessage();


    try {

        const response =
            await fetch(
                "/ask",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            question:
                                question
                        })
                }
            );


        const data =
            await response.json();


        removeMessage(
            thinkingId
        );


        if (!response.ok) {

            addAIMessage(
                data.error ||
                    "Something went wrong."
            );

            return;
        }


        addAIMessage(
            data.answer,
            true
        );


        /*
         * Save question + answer
         * inside current chat.
         */

        currentChat.messages.push({

            question:
                question,

            answer:
                data.answer
        });


        /*
         * First question becomes
         * the chat's visible title.
         */

        if (
            currentChat.messages.length === 1
        ) {

            currentChat.title =
                makeQuestionTitle(
                    question
                );
        }


        saveChats();

    } catch (error) {

        console.error(error);


        removeMessage(
            thinkingId
        );


        addAIMessage(
            "Could not reach the server. Please try again."
        );

    } finally {

        askBtn.disabled =
            false;

        questionInput.focus();
    }
}


/* ============================================================
   CHAT TITLE FROM FIRST QUESTION
============================================================ */

function makeQuestionTitle(
    question
) {

    const clean =
        question
            .replace(
                /\s+/g,
                " "
            )
            .trim();


    if (clean.length <= 42) {

        return clean;
    }


    return (
        clean.substring(
            0,
            42
        ).trim() +
        "..."
    );
}


/* ============================================================
   USER MESSAGE
============================================================ */

function addUserMessage(
    question
) {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "message user";


    wrapper.innerHTML = `

        <div class="message-content">

            <div class="message-bubble">
                ${escapeHtml(question)}
            </div>

            <div class="message-time">
                ${getTime()}
            </div>

        </div>
    `;


    messages.appendChild(
        wrapper
    );


    scrollToLatest();
}


/* ============================================================
   AI MESSAGE
============================================================ */

function addAIMessage(
    answer,
    showActions = false
) {

    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "message ai";


    wrapper.innerHTML = `

        <div class="ai-row">

            <div class="ai-avatar">
                ✦
            </div>

            <div class="message-content">

                <div class="message-bubble">

                    <div class="answer-text">
                        ${renderAnswer(answer)}
                    </div>

                </div>

                <div class="message-time">
                    DocuMind · ${getTime()}
                </div>

                ${
                    showActions
                        ?
                        `
                            <div class="message-actions">

                                <button
                                    class="message-action copy-answer"
                                    type="button"
                                    title="Copy answer"
                                >
                                    ⧉
                                </button>

                                <button
                                    class="message-action bookmark-answer"
                                    type="button"
                                    title="Bookmark answer"
                                >
                                    ♡
                                </button>

                            </div>
                        `
                        :
                        ""
                }

            </div>

        </div>
    `;


    messages.appendChild(
        wrapper
    );


    const copyButton =
        wrapper.querySelector(
            ".copy-answer"
        );


    if (copyButton) {

        copyButton.addEventListener(
            "click",
            async () => {

                try {

                    await navigator.clipboard.writeText(
                        answer
                    );

                    showToast(
                        "Answer copied"
                    );

                } catch {

                    showToast(
                        "Could not copy answer"
                    );
                }
            }
        );
    }


    const bookmarkButton =
        wrapper.querySelector(
            ".bookmark-answer"
        );


    if (bookmarkButton) {

        bookmarkButton.addEventListener(
            "click",
            () => {

                saveBookmark(
                    answer
                );


                bookmarkButton.textContent =
                    "♥";


                showToast(
                    "Answer bookmarked"
                );
            }
        );
    }


    scrollToLatest();
}


/* ============================================================
   THINKING
============================================================ */

function addThinkingMessage() {

    const id =
        `thinking-${Date.now()}`;


    const wrapper =
        document.createElement(
            "div"
        );


    wrapper.className =
        "message ai";


    wrapper.id =
        id;


    wrapper.innerHTML = `

        <div class="ai-row">

            <div class="ai-avatar">
                ✦
            </div>

            <div class="message-content">

                <div class="message-bubble">

                    <div class="answer-text">

                        <p>
                            Searching your document...
                        </p>

                    </div>

                </div>

            </div>

        </div>
    `;


    messages.appendChild(
        wrapper
    );


    scrollToLatest();


    return id;
}


/* ============================================================
   REMOVE
============================================================ */

function removeMessage(id) {

    const element =
        document.getElementById(
            id
        );


    if (element) {

        element.remove();
    }
}


/* ============================================================
   SCROLL
============================================================ */

function scrollToLatest() {

    setTimeout(
        () => {

            const lastMessage =
                messages.querySelector(
                    ".message:last-child"
                );


            if (lastMessage) {

                lastMessage.scrollIntoView({
                    behavior: "smooth",
                    block: "end"
                });
            }

        },
        50
    );
}


/* ============================================================
   TIME
============================================================ */

function getTime() {

    return new Date()
        .toLocaleTimeString(
            [],
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );
}


/* ============================================================
   ANSWER RENDERING
============================================================ */

function renderAnswer(text) {

    let safe =
        escapeHtml(
            text || ""
        );


    /*
     * Bold markdown
     *
     * **PNR:** 12345
     *
     * becomes:
     *
     * PNR: 12345
     */

    safe =
        safe.replace(
            /\*\*(.*?)\*\*/g,
            "<strong>$1</strong>"
        );


    const lines =
        safe.split("\n");


    let html = "";

    let listType =
        null;


    function closeList() {

        if (listType === "ul") {

            html += "</ul>";
        }

        if (listType === "ol") {

            html += "</ol>";
        }

        listType =
            null;
    }


    for (
        const rawLine
        of lines
    ) {

        const line =
            rawLine.trim();


        if (!line) {

            continue;
        }


        /*
         * Bullet list
         */

        if (
            line.startsWith("- ") ||
            line.startsWith("• ")
        ) {

            if (listType !== "ul") {

                closeList();

                html += "<ul>";

                listType =
                    "ul";
            }


            html +=
                `<li>${line.substring(2)}</li>`;


            continue;
        }


        /*
         * Numbered list
         */

        if (
            /^\d+\.\s/.test(line)
        ) {

            if (listType !== "ol") {

                closeList();

                html += "<ol>";

                listType =
                    "ol";
            }


            html +=
                `<li>${line.replace(
                    /^\d+\.\s/,
                    ""
                )}</li>`;


            continue;
        }


        closeList();


        /*
         * Normal paragraph
         */

        html +=
            `<p>${line}</p>`;
    }


    closeList();


    return html;
}


/* ============================================================
   CLEAR CURRENT CHAT
============================================================ */

clearChatBtn.addEventListener(
    "click",
    () => {

        messages.innerHTML = `

            <div class="chat-empty">

                <div class="chat-empty-icon">
                    ✦
                </div>

                <h3>
                    Your document is ready
                </h3>

                <p>
                    Ask your first question below.
                </p>

            </div>
        `;


        /*
         * Clear the current chat's messages too.
         */

        if (currentChat) {

            currentChat.messages =
                [];


            currentChat.title =
                createChatTitle(
                    currentChat.document
                );


            saveChats();
        }


        showToast(
            "Chat cleared"
        );


        questionInput.focus();
    }
);


/* ============================================================
   CHANGE DOCUMENT
============================================================ */

function chooseAnotherDocument() {

    /*
     * Changing document starts a fresh chat.
     */

    currentChat =
        null;

    documentProcessed =
        false;

    selectedPdf =
        null;

    pdfInput.value =
        "";

    selectedFile.hidden =
        true;

    processBtn.disabled =
        true;

    uploadBtn.disabled =
        false;


    hideAllViews();

    uploadView.hidden =
        false;


    setActiveNav(
        documentsBtn
    );


    sidebarFileName.textContent =
        "No document";


    sidebarFileMeta.textContent =
        "Upload a PDF to begin";


    sidebarCheck.hidden =
        true;


    setStatus("");


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });


    showToast(
        "Choose a new document"
    );
}


changeDocumentBtn.addEventListener(
    "click",
    chooseAnotherDocument
);


changeDocumentMain.addEventListener(
    "click",
    chooseAnotherDocument
);


attachBtn.addEventListener(
    "click",
    chooseAnotherDocument
);


/* ============================================================
   EXAMPLE QUESTIONS
============================================================ */

document
    .querySelectorAll(
        ".example-question"
    )
    .forEach(
        button => {

            button.addEventListener(
                "click",
                () => {

                    if (!documentProcessed) {

                        showToast(
                            "Process a document first."
                        );

                        return;
                    }


                    questionInput.value =
                        button.textContent.trim();


                    /*
                     * Move user into chat
                     * if somehow still on home.
                     */

                    hideAllViews();

                    chatView.hidden =
                        false;


                    setActiveNav(
                        homeBtn
                    );


                    questionInput.focus();
                }
            );
        }
    );


/* ============================================================
   THEME
============================================================ */

function toggleTheme() {

    const dark =
        document.body.classList.toggle(
            "dark"
        );


    localStorage.setItem(
        "documind_theme",
        dark
            ? "dark"
            : "light"
    );


    showToast(
        dark
            ? "Dark theme enabled"
            : "Light theme enabled"
    );
}


themeBtn.addEventListener(
    "click",
    toggleTheme
);


topThemeBtn.addEventListener(
    "click",
    toggleTheme
);


if (
    localStorage.getItem(
        "documind_theme"
    ) === "dark"
) {

    document.body.classList.add(
        "dark"
    );
}


/* ============================================================
   HELP
============================================================ */

helpBtn.addEventListener(
    "click",
    () => {

        showToast(
            "Upload PDF → Process → Ask questions"
        );
    }
);