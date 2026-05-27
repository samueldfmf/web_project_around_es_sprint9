interface ApiOptions {
  baseUrl: string;
  headers: Record<string, string>;
}

class Api {
  private _baseUrl: string;
  private _headers: Record<string, string>;

  constructor({ baseUrl, headers }: ApiOptions) {
    this._baseUrl = baseUrl;
    this._headers = headers;
  }

  private async _checkResponse(res: Response): Promise<any> {
    if (res.ok) {
      return await res.json();
    }
    throw new Error(`Error: ${res.status}`);
  }

  async getUserInfo(): Promise<UserApiData> {
    const res = await fetch(`${this._baseUrl}/users/me`, {
      headers: this._headers,
    });
    return await this._checkResponse(res);
  }

  async getInitialCards(): Promise<CardData[]> {
    const res = await fetch(`${this._baseUrl}/cards`, {
      headers: this._headers,
    });
    return await this._checkResponse(res);
  }

  async updateUserInfo(name: string, about: string): Promise<UserApiData> {
    const res = await fetch(`${this._baseUrl}/users/me`, {
      method: "PATCH",
      headers: this._headers,
      body: JSON.stringify({ name, about }),
    });
    return await this._checkResponse(res);
  }

  async updateAvatar(avatar: string): Promise<UserApiData> {
    const res = await fetch(`${this._baseUrl}/users/me/avatar`, {
      method: "PATCH",
      headers: this._headers,
      body: JSON.stringify({ avatar }),
    });
    return await this._checkResponse(res);
  }

  async addCard(name: string, link: string): Promise<CardData> {
    const res = await fetch(`${this._baseUrl}/cards`, {
      method: "POST",
      headers: this._headers,
      body: JSON.stringify({ name, link }),
    });
    return await this._checkResponse(res);
  }

  async deleteCard(cardId: string): Promise<any> {
    const res = await fetch(`${this._baseUrl}/cards/${cardId}`, {
      method: "DELETE",
      headers: this._headers,
    });
    return await this._checkResponse(res);
  }

  async likeCard(cardId: string): Promise<CardData> {
    const res = await fetch(`${this._baseUrl}/cards/${cardId}/likes`, {
      method: "PUT",
      headers: this._headers,
    });
    return await this._checkResponse(res);
  }

  async unlikeCard(cardId: string): Promise<CardData> {
    const res = await fetch(`${this._baseUrl}/cards/${cardId}/likes`, {
      method: "DELETE",
      headers: this._headers,
    });
    return await this._checkResponse(res);
  }
}
