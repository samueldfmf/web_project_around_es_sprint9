interface CardData {
  _id: string;
  name: string;
  link: string;
  owner: string;
  createdAt: string;
  isLiked: boolean;
}

interface CardFormData {
  name: string;
  link: string;
}

class Card {
  private _id: string;
  private _name: string;
  private _link: string;
  private _isLiked: boolean;
  private _ownerId: string;
  private _userId: string;
  private _templateSelector: string;
  private _handleCardClick: (name: string, link: string) => void;
  private _handleDeleteClick: (card: Card) => void;
  private _handleLikeClick: (card: Card) => void;
  private _cardElement: HTMLElement | null = null;
  private _likeButton: HTMLButtonElement | null = null;

  constructor(
    data: CardData,
    templateSelector: string,
    userId: string,
    handleCardClick: (name: string, link: string) => void,
    handleDeleteClick: (card: Card) => void,
    handleLikeClick: (card: Card) => void
  ) {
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

  public getId(): string {
    return this._id;
  }

  public getIsLiked(): boolean {
    return this._isLiked;
  }

  public updateLikeStatus(isLiked: boolean): void {
    this._isLiked = isLiked;
    if (this._likeButton) {
      this._likeButton.classList.toggle("card__like-button_is-active", isLiked);
    }
  }

  public remove(): void {
    if (this._cardElement) {
      this._cardElement.remove();
    }
  }

  private _getTemplate(): HTMLElement {
    const templateElement = document.querySelector(
      this._templateSelector
    ) as HTMLTemplateElement;

    return templateElement.content
      .querySelector(".card")
      ?.cloneNode(true) as HTMLElement;
  }

  private _setEventListeners(cardElement: HTMLElement): void {
    this._likeButton = cardElement.querySelector(
      ".card__like-button"
    ) as HTMLButtonElement;
    const deleteButton = cardElement.querySelector(
      ".card__delete-button"
    ) as HTMLButtonElement;
    const cardImage = cardElement.querySelector(
      ".card__image"
    ) as HTMLImageElement;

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

  public generateCard(): HTMLElement {
    this._cardElement = this._getTemplate();
    const cardTitle = this._cardElement.querySelector(
      ".card__title"
    ) as HTMLElement;
    const cardImage = this._cardElement.querySelector(
      ".card__image"
    ) as HTMLImageElement;
    const deleteButton = this._cardElement.querySelector(
      ".card__delete-button"
    ) as HTMLButtonElement;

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
