type FormSubmitHandler = (inputValues: Record<string, string>) => void;

class PopupWithForm extends Popup {
  private _formElement: HTMLFormElement;
  private _inputList: HTMLInputElement[];
  private _handleFormSubmit: FormSubmitHandler;
  private _submitButton: HTMLButtonElement;

  constructor(popupSelector: string, handleFormSubmit: FormSubmitHandler) {
    super(popupSelector);

    this._formElement = this._popupElement.querySelector(
      ".popup__form"
    ) as HTMLFormElement;
    this._inputList = Array.from(
      this._formElement.querySelectorAll(".popup__input")
    ) as HTMLInputElement[];
    this._handleFormSubmit = handleFormSubmit;
    this._submitButton = this._formElement.querySelector(
      ".popup__button"
    ) as HTMLButtonElement;
  }

  private _getInputValues(): Record<string, string> {
    const inputValues: Record<string, string> = {};

    this._inputList.forEach((inputElement) => {
      inputValues[inputElement.name] = inputElement.value;
    });

    return inputValues;
  }

  public setEventListeners(): void {
    super.setEventListeners();

    this._formElement.addEventListener("submit", (evt: SubmitEvent) => {
      evt.preventDefault();
      this._handleFormSubmit(this._getInputValues());
    });
  }

  public setButtonText(text: string): void {
    this._submitButton.textContent = text;
  }

  public close(): void {
    super.close();
    this._formElement.reset();
  }
}