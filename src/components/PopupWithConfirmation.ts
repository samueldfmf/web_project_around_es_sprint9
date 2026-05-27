type ConfirmSubmitHandler = () => void;

class PopupWithConfirmation extends Popup {
  private _handleConfirm: ConfirmSubmitHandler | null = null;
  private _submitButton: HTMLButtonElement;

  constructor(popupSelector: string) {
    super(popupSelector);
    this._submitButton = this._popupElement.querySelector(
      ".popup__button"
    ) as HTMLButtonElement;
  }

  public setSubmitAction(handler: ConfirmSubmitHandler): void {
    this._handleConfirm = handler;
  }

  public setButtonText(text: string): void {
    this._submitButton.textContent = text;
  }

  public setEventListeners(): void {
    super.setEventListeners();
    this._submitButton.addEventListener("click", () => {
      if (this._handleConfirm) {
        this._handleConfirm();
      }
    });
  }
}
