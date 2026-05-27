interface UserData {
  name: string;
  description: string;
}

interface UserApiData {
  name: string;
  about: string;
  avatar: string;
  _id: string;
}

interface UserInfoSelectors {
  nameSelector: string;
  descriptionSelector: string;
  avatarSelector: string;
}

class UserInfo {
  private _nameElement: HTMLElement;
  private _descriptionElement: HTMLElement;
  private _avatarElement: HTMLImageElement;
  private _userId: string = "";

  constructor({
    nameSelector,
    descriptionSelector,
    avatarSelector,
  }: UserInfoSelectors) {
    this._nameElement = document.querySelector(nameSelector) as HTMLElement;
    this._descriptionElement = document.querySelector(
      descriptionSelector
    ) as HTMLElement;
    this._avatarElement = document.querySelector(
      avatarSelector
    ) as HTMLImageElement;
  }

  public getUserId(): string {
    return this._userId;
  }

  public getUserInfo(): UserData {
    return {
      name: this._nameElement.textContent || "",
      description: this._descriptionElement.textContent || "",
    };
  }

  public setUserInfo({ name, description }: UserData): void {
    this._nameElement.textContent = name;
    this._descriptionElement.textContent = description;
  }

  public setUserData(data: UserApiData): void {
    this._userId = data._id;
    this._nameElement.textContent = data.name;
    this._descriptionElement.textContent = data.about;
    this._avatarElement.src = data.avatar;
  }
}
