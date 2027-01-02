export class BrandAccessForbiddenError extends Error {
  constructor() {
    super("The current user is not allowed to manage this brand.");
    this.name = "BrandAccessForbiddenError";
  }
}

export class BrandSelectionRequiredError extends Error {
  constructor() {
    super("Administrators must select a brand.");
    this.name = "BrandSelectionRequiredError";
  }
}

export class BrandNotFoundError extends Error {
  constructor(brandId: string) {
    super(`Brand "${brandId}" was not found.`);
    this.name = "BrandNotFoundError";
  }
}
