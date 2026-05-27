const editProfileButton = document.querySelector(
  ".profile__edit-button"
) as HTMLButtonElement;
const editProfileModal = document.querySelector("#edit-popup") as HTMLElement;
const editProfileForm = editProfileModal.querySelector(
  ".popup__form"
) as HTMLFormElement;
const nameInput = editProfileModal.querySelector(
  ".popup__input_type_name"
) as HTMLInputElement;
const descriptionInput = editProfileModal.querySelector(
  ".popup__input_type_description"
) as HTMLInputElement;

const addCardButton = document.querySelector(
  ".profile__add-button"
) as HTMLButtonElement;
const addCardModal = document.querySelector("#new-card-popup") as HTMLElement;
const addCardForm = addCardModal.querySelector(
  ".popup__form"
) as HTMLFormElement;

const avatarButton = document.querySelector(
  ".profile__avatar-button"
) as HTMLButtonElement;
const avatarModal = document.querySelector("#avatar-popup") as HTMLElement;
const avatarForm = avatarModal.querySelector(
  ".popup__form"
) as HTMLFormElement;

const api = new Api(apiConfig);

const editProfileFormValidator = new FormValidator(
  defaultFormConfig,
  editProfileForm
);
const addCardFormValidator = new FormValidator(defaultFormConfig, addCardForm);
const avatarFormValidator = new FormValidator(defaultFormConfig, avatarForm);

const cardSection = new Section<CardData>(
  {
    items: [],
    renderer: (card: CardData) => {
      renderCard(card);
    },
  },
  ".cards__list"
);

const userInfo = new UserInfo({
  nameSelector: ".profile__title",
  descriptionSelector: ".profile__description",
  avatarSelector: ".profile__image",
});

const imagePopup = new PopupWithImage("#image-popup");
const deleteConfirmPopup = new PopupWithConfirmation("#delete-popup");

const editProfilePopup = new PopupWithForm(
  "#edit-popup",
  async (inputValues) => {
    editProfilePopup.setButtonText("Guardando...");
    try {
      const updatedData = await api.updateUserInfo(
        inputValues.name,
        inputValues.description
      );
      userInfo.setUserData(updatedData);
      editProfilePopup.close();
    } catch (err) {
      console.error(err);
    } finally {
      editProfilePopup.setButtonText("Guardar");
    }
  }
);

const addCardPopup = new PopupWithForm(
  "#new-card-popup",
  async (inputValues) => {
    addCardPopup.setButtonText("Guardando...");
    try {
      const newCardData = await api.addCard(
        inputValues["place-name"],
        inputValues.link
      );
      renderCard(newCardData);
      addCardPopup.close();
    } catch (err) {
      console.error(err);
    } finally {
      addCardPopup.setButtonText("Crear");
    }
  }
);

const avatarPopup = new PopupWithForm(
  "#avatar-popup",
  async (inputValues) => {
    avatarPopup.setButtonText("Guardando...");
    try {
      const updatedData = await api.updateAvatar(inputValues.avatar);
      userInfo.setUserData(updatedData);
      avatarPopup.close();
    } catch (err) {
      console.error(err);
    } finally {
      avatarPopup.setButtonText("Guardar");
    }
  }
);

function handleCardClick(name: string, link: string): void {
  imagePopup.open(name, link);
}

function handleDeleteClick(card: Card): void {
  deleteConfirmPopup.setSubmitAction(async () => {
    deleteConfirmPopup.setButtonText("Eliminando...");
    try {
      await api.deleteCard(card.getId());
      card.remove();
      deleteConfirmPopup.close();
    } catch (err) {
      console.error(err);
    } finally {
      deleteConfirmPopup.setButtonText("Sí");
    }
  });
  deleteConfirmPopup.open();
}

async function handleLikeClick(card: Card): Promise<void> {
  try {
    const updatedCard = card.getIsLiked()
      ? await api.unlikeCard(card.getId())
      : await api.likeCard(card.getId());
    card.updateLikeStatus(updatedCard.isLiked);
  } catch (err) {
    console.error(err);
  }
}

function createCard(data: CardData): HTMLElement {
  const card = new Card(
    data,
    "#card-template",
    userInfo.getUserId(),
    handleCardClick,
    handleDeleteClick,
    handleLikeClick
  );
  return card.generateCard();
}

function renderCard(data: CardData): void {
  const cardElement = createCard(data);
  cardSection.addItem(cardElement);
}

function fillProfileForm(): void {
  const profileData = userInfo.getUserInfo();
  nameInput.value = profileData.name;
  descriptionInput.value = profileData.description;
}

function handleOpenEditModal(): void {
  fillProfileForm();
  editProfileFormValidator.resetValidation();
  editProfilePopup.open();
}

function handleOpenAddCardModal(): void {
  addCardForm.reset();
  addCardFormValidator.resetValidation();
  addCardPopup.open();
}

function handleOpenAvatarModal(): void {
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
  } catch (err) {
    console.error("Fallo al cargar datos iniciales:", err);
  }
})();
