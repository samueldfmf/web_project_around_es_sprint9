"use strict";
const defaultFormConfig = {
    inputSelector: ".popup__input",
    submitButtonSelector: ".popup__button",
    inactiveButtonClass: "popup__button_disabled",
    inputErrorClass: "popup__input_type_error",
    errorClass: "popup__error_visible",
};
const apiConfig = {
    baseUrl: "https://around-api.es.tripleten-services.com/v1",
    headers: {
        authorization: "bb2683e9-8eb6-430b-84fa-177f303a642d",
        "Content-Type": "application/json",
    },
};
class FormValidator {
    _config;
    _formElement;
    _inputList;
    _buttonElement;
    constructor(config, formElement) {
        this._config = config;
        this._formElement = formElement;
        this._inputList = Array.from(this._formElement.querySelectorAll(this._config.inputSelector));
        this._buttonElement = this._formElement.querySelector(this._config.submitButtonSelector);
    }
    _showInputError(inputElement, errorMessage) {
        const errorElement = this._formElement.querySelector(`#${inputElement.id}-error`);
        inputElement.classList.add(this._config.inputErrorClass);
        errorElement.textContent = errorMessage;
        errorElement.classList.add(this._config.errorClass);
    }
    _hideInputError(inputElement) {
        const errorElement = this._formElement.querySelector(`#${inputElement.id}-error`);
        inputElement.classList.remove(this._config.inputErrorClass);
        errorElement.textContent = "";
        errorElement.classList.remove(this._config.errorClass);
    }
    _checkInputValidity(inputElement) {
        if (!inputElement.validity.valid) {
            this._showInputError(inputElement, inputElement.validationMessage);
        }
        else {
            this._hideInputError(inputElement);
        }
    }
    _hasInvalidInput() {
        return this._inputList.some((inputElement) => {
            return !inputElement.validity.valid;
        });
    }
    _disableButton() {
        this._buttonElement.disabled = true;
        this._buttonElement.classList.add(this._config.inactiveButtonClass);
    }
    _enableButton() {
        this._buttonElement.disabled = false;
        this._buttonElement.classList.remove(this._config.inactiveButtonClass);
    }
    _toggleButtonState() {
        if (this._hasInvalidInput()) {
            this._disableButton();
        }
        else {
            this._enableButton();
        }
    }
    _setEventListeners() {
        this._toggleButtonState();
        this._inputList.forEach((inputElement) => {
            inputElement.addEventListener("input", () => {
                this._checkInputValidity(inputElement);
                this._toggleButtonState();
            });
        });
    }
    enableValidation() {
        this._setEventListeners();
    }
    resetValidation() {
        this._toggleButtonState();
        this._inputList.forEach((inputElement) => {
            this._hideInputError(inputElement);
        });
    }
}
class Card {
    _id;
    _name;
    _link;
    _isLiked;
    _ownerId;
    _userId;
    _templateSelector;
    _handleCardClick;
    _handleDeleteClick;
    _handleLikeClick;
    _cardElement = null;
    _likeButton = null;
    constructor(data, templateSelector, userId, handleCardClick, handleDeleteClick, handleLikeClick) {
        this._id = data._id;
        this._name = data.name;
        this._link = data.link;
        this._isLiked = data.isLiked;
        this._ownerId = data.owner;
        this._userId = userId;
        this._templateSelector = templateSelector;
        this._handleCardClick = handleCardClick;
        this._handleDeleteClick = handleDeleteClick;
        this._handleLikeClick = handleLikeClick;
    }
    getId() {
        return this._id;
    }
    getIsLiked() {
        return this._isLiked;
    }
    updateLikeStatus(isLiked) {
        this._isLiked = isLiked;
        if (this._likeButton) {
            this._likeButton.classList.toggle("card__like-button_is-active", isLiked);
        }
    }
    remove() {
        if (this._cardElement) {
            this._cardElement.remove();
        }
    }
    _getTemplate() {
        const templateElement = document.querySelector(this._templateSelector);
        return templateElement.content
            .querySelector(".card")
            ?.cloneNode(true);
    }
    _setEventListeners(cardElement) {
        this._likeButton = cardElement.querySelector(".card__like-button");
        const deleteButton = cardElement.querySelector(".card__delete-button");
        const cardImage = cardElement.querySelector(".card__image");
        this._likeButton.addEventListener("click", () => {
            this._handleLikeClick(this);
        });
        deleteButton.addEventListener("click", () => {
            this._handleDeleteClick(this);
        });
        cardImage.addEventListener("click", () => {
            this._handleCardClick(this._name, this._link);
        });
    }
    generateCard() {
        this._cardElement = this._getTemplate();
        const cardTitle = this._cardElement.querySelector(".card__title");
        const cardImage = this._cardElement.querySelector(".card__image");
        const deleteButton = this._cardElement.querySelector(".card__delete-button");
        cardTitle.textContent = this._name;
        cardImage.src = this._link;
        cardImage.alt = this._name;
        if (this._ownerId !== this._userId) {
            deleteButton.style.display = "none";
        }
        this._setEventListeners(this._cardElement);
        this.updateLikeStatus(this._isLiked);
        return this._cardElement;
    }
}
class Section {
    _items;
    _renderer;
    _container;
    constructor({ items, renderer }, containerSelector) {
        this._items = items;
        this._renderer = renderer;
        this._container = document.querySelector(containerSelector);
    }
    renderItems() {
        this._items.forEach((item) => {
            this._renderer(item);
        });
    }
    addItem(element) {
        this._container.prepend(element);
    }
}
class Popup {
    _popupElement;
    constructor(popupSelector) {
        this._popupElement = document.querySelector(popupSelector);
        this._handleEscClose = this._handleEscClose.bind(this);
    }
    _handleEscClose(evt) {
        if (evt.key === "Escape") {
            this.close();
        }
    }
    open() {
        this._popupElement.classList.add("popup_is-opened");
        document.addEventListener("keydown", this._handleEscClose);
    }
    close() {
        this._popupElement.classList.remove("popup_is-opened");
        document.removeEventListener("keydown", this._handleEscClose);
    }
    setEventListeners() {
        const closeButton = this._popupElement.querySelector(".popup__close");
        closeButton.addEventListener("click", () => {
            this.close();
        });
        this._popupElement.addEventListener("mousedown", (evt) => {
            if (evt.target === this._popupElement) {
                this.close();
            }
        });
    }
}
class PopupWithImage extends Popup {
    _imageElement;
    _captionElement;
    constructor(popupSelector) {
        super(popupSelector);
        this._imageElement = this._popupElement.querySelector(".popup__image");
        this._captionElement = this._popupElement.querySelector(".popup__caption");
    }
    open(name, link) {
        if (!name || !link) {
            return;
        }
        this._imageElement.src = link;
        this._imageElement.alt = name;
        this._captionElement.textContent = name;
        super.open();
    }
}
class PopupWithForm extends Popup {
    _formElement;
    _inputList;
    _handleFormSubmit;
    _submitButton;
    constructor(popupSelector, handleFormSubmit) {
        super(popupSelector);
        this._formElement = this._popupElement.querySelector(".popup__form");
        this._inputList = Array.from(this._formElement.querySelectorAll(".popup__input"));
        this._handleFormSubmit = handleFormSubmit;
        this._submitButton = this._formElement.querySelector(".popup__button");
    }
    _getInputValues() {
        const inputValues = {};
        this._inputList.forEach((inputElement) => {
            inputValues[inputElement.name] = inputElement.value;
        });
        return inputValues;
    }
    setEventListeners() {
        super.setEventListeners();
        this._formElement.addEventListener("submit", (evt) => {
            evt.preventDefault();
            this._handleFormSubmit(this._getInputValues());
        });
    }
    setButtonText(text) {
        this._submitButton.textContent = text;
    }
    close() {
        super.close();
        this._formElement.reset();
    }
}
class PopupWithConfirmation extends Popup {
    _handleConfirm = null;
    _submitButton;
    constructor(popupSelector) {
        super(popupSelector);
        this._submitButton = this._popupElement.querySelector(".popup__button");
    }
    setSubmitAction(handler) {
        this._handleConfirm = handler;
    }
    setButtonText(text) {
        this._submitButton.textContent = text;
    }
    setEventListeners() {
        super.setEventListeners();
        this._submitButton.addEventListener("click", () => {
            if (this._handleConfirm) {
                this._handleConfirm();
            }
        });
    }
}
class UserInfo {
    _nameElement;
    _descriptionElement;
    _avatarElement;
    _userId = "";
    constructor({ nameSelector, descriptionSelector, avatarSelector, }) {
        this._nameElement = document.querySelector(nameSelector);
        this._descriptionElement = document.querySelector(descriptionSelector);
        this._avatarElement = document.querySelector(avatarSelector);
    }
    getUserId() {
        return this._userId;
    }
    getUserInfo() {
        return {
            name: this._nameElement.textContent || "",
            description: this._descriptionElement.textContent || "",
        };
    }
    setUserInfo({ name, description }) {
        this._nameElement.textContent = name;
        this._descriptionElement.textContent = description;
    }
    setUserData(data) {
        this._userId = data._id;
        this._nameElement.textContent = data.name;
        this._descriptionElement.textContent = data.about;
        this._avatarElement.src = data.avatar;
    }
}
class Api {
    _baseUrl;
    _headers;
    constructor({ baseUrl, headers }) {
        this._baseUrl = baseUrl;
        this._headers = headers;
    }
    async _checkResponse(res) {
        if (res.ok) {
            return await res.json();
        }
        throw new Error(`Error: ${res.status}`);
    }
    async getUserInfo() {
        const res = await fetch(`${this._baseUrl}/users/me`, {
            headers: this._headers,
        });
        return await this._checkResponse(res);
    }
    async getInitialCards() {
        const res = await fetch(`${this._baseUrl}/cards`, {
            headers: this._headers,
        });
        return await this._checkResponse(res);
    }
    async updateUserInfo(name, about) {
        const res = await fetch(`${this._baseUrl}/users/me`, {
            method: "PATCH",
            headers: this._headers,
            body: JSON.stringify({ name, about }),
        });
        return await this._checkResponse(res);
    }
    async updateAvatar(avatar) {
        const res = await fetch(`${this._baseUrl}/users/me/avatar`, {
            method: "PATCH",
            headers: this._headers,
            body: JSON.stringify({ avatar }),
        });
        return await this._checkResponse(res);
    }
    async addCard(name, link) {
        const res = await fetch(`${this._baseUrl}/cards`, {
            method: "POST",
            headers: this._headers,
            body: JSON.stringify({ name, link }),
        });
        return await this._checkResponse(res);
    }
    async deleteCard(cardId) {
        const res = await fetch(`${this._baseUrl}/cards/${cardId}`, {
            method: "DELETE",
            headers: this._headers,
        });
        return await this._checkResponse(res);
    }
    async likeCard(cardId) {
        const res = await fetch(`${this._baseUrl}/cards/${cardId}/likes`, {
            method: "PUT",
            headers: this._headers,
        });
        return await this._checkResponse(res);
    }
    async unlikeCard(cardId) {
        const res = await fetch(`${this._baseUrl}/cards/${cardId}/likes`, {
            method: "DELETE",
            headers: this._headers,
        });
        return await this._checkResponse(res);
    }
}
const editProfileButton = document.querySelector(".profile__edit-button");
const editProfileModal = document.querySelector("#edit-popup");
const editProfileForm = editProfileModal.querySelector(".popup__form");
const nameInput = editProfileModal.querySelector(".popup__input_type_name");
const descriptionInput = editProfileModal.querySelector(".popup__input_type_description");
const addCardButton = document.querySelector(".profile__add-button");
const addCardModal = document.querySelector("#new-card-popup");
const addCardForm = addCardModal.querySelector(".popup__form");
const avatarButton = document.querySelector(".profile__avatar-button");
const avatarModal = document.querySelector("#avatar-popup");
const avatarForm = avatarModal.querySelector(".popup__form");
const api = new Api(apiConfig);
const editProfileFormValidator = new FormValidator(defaultFormConfig, editProfileForm);
const addCardFormValidator = new FormValidator(defaultFormConfig, addCardForm);
const avatarFormValidator = new FormValidator(defaultFormConfig, avatarForm);
const cardSection = new Section({
    items: [],
    renderer: (card) => {
        renderCard(card);
    },
}, ".cards__list");
const userInfo = new UserInfo({
    nameSelector: ".profile__title",
    descriptionSelector: ".profile__description",
    avatarSelector: ".profile__image",
});
const imagePopup = new PopupWithImage("#image-popup");
const deleteConfirmPopup = new PopupWithConfirmation("#delete-popup");
const editProfilePopup = new PopupWithForm("#edit-popup", async (inputValues) => {
    editProfilePopup.setButtonText("Guardando...");
    try {
        const updatedData = await api.updateUserInfo(inputValues.name, inputValues.description);
        userInfo.setUserData(updatedData);
        editProfilePopup.close();
    }
    catch (err) {
        console.error(err);
    }
    finally {
        editProfilePopup.setButtonText("Guardar");
    }
});
const addCardPopup = new PopupWithForm("#new-card-popup", async (inputValues) => {
    addCardPopup.setButtonText("Guardando...");
    try {
        const newCardData = await api.addCard(inputValues["place-name"], inputValues.link);
        renderCard(newCardData);
        addCardPopup.close();
    }
    catch (err) {
        console.error(err);
    }
    finally {
        addCardPopup.setButtonText("Crear");
    }
});
const avatarPopup = new PopupWithForm("#avatar-popup", async (inputValues) => {
    avatarPopup.setButtonText("Guardando...");
    try {
        const updatedData = await api.updateAvatar(inputValues.avatar);
        userInfo.setUserData(updatedData);
        avatarPopup.close();
    }
    catch (err) {
        console.error(err);
    }
    finally {
        avatarPopup.setButtonText("Guardar");
    }
});
function handleCardClick(name, link) {
    imagePopup.open(name, link);
}
function handleDeleteClick(card) {
    deleteConfirmPopup.setSubmitAction(async () => {
        deleteConfirmPopup.setButtonText("Eliminando...");
        try {
            await api.deleteCard(card.getId());
            card.remove();
            deleteConfirmPopup.close();
        }
        catch (err) {
            console.error(err);
        }
        finally {
            deleteConfirmPopup.setButtonText("Sí");
        }
    });
    deleteConfirmPopup.open();
}
async function handleLikeClick(card) {
    try {
        const updatedCard = card.getIsLiked()
            ? await api.unlikeCard(card.getId())
            : await api.likeCard(card.getId());
        card.updateLikeStatus(updatedCard.isLiked);
    }
    catch (err) {
        console.error(err);
    }
}
function createCard(data) {
    const card = new Card(data, "#card-template", userInfo.getUserId(), handleCardClick, handleDeleteClick, handleLikeClick);
    return card.generateCard();
}
function renderCard(data) {
    const cardElement = createCard(data);
    cardSection.addItem(cardElement);
}
function fillProfileForm() {
    const profileData = userInfo.getUserInfo();
    nameInput.value = profileData.name;
    descriptionInput.value = profileData.description;
}
function handleOpenEditModal() {
    fillProfileForm();
    editProfileFormValidator.resetValidation();
    editProfilePopup.open();
}
function handleOpenAddCardModal() {
    addCardForm.reset();
    addCardFormValidator.resetValidation();
    addCardPopup.open();
}
function handleOpenAvatarModal() {
    avatarForm.reset();
    avatarFormValidator.resetValidation();
    avatarPopup.open();
}
editProfileButton.addEventListener("click", handleOpenEditModal);
addCardButton.addEventListener("click", handleOpenAddCardModal);
avatarButton.addEventListener("click", handleOpenAvatarModal);
editProfileFormValidator.enableValidation();
addCardFormValidator.enableValidation();
avatarFormValidator.enableValidation();
editProfilePopup.setEventListeners();
addCardPopup.setEventListeners();
imagePopup.setEventListeners();
deleteConfirmPopup.setEventListeners();
avatarPopup.setEventListeners();
(async () => {
    try {
        const [userData, initialCards] = await Promise.all([
            api.getUserInfo(),
            api.getInitialCards(),
        ]);
        userInfo.setUserData(userData);
        [...initialCards].reverse().forEach((cardData) => {
            renderCard(cardData);
        });
    }
    catch (err) {
        console.error("Fallo al cargar datos iniciales:", err);
    }
})();
