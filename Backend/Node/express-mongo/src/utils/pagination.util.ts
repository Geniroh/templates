export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: PaginationMeta;
}

export class PaginationUtil {
  private static readonly DEFAULT_PAGE = 1;
  private static readonly DEFAULT_LIMIT = 10;
  private static readonly MAX_LIMIT = 100;

  static parsePaginationParams(params: PaginationParams): {
    page: number;
    limit: number;
    skip: number;
  } {
    let page = parseInt(String(params.page || this.DEFAULT_PAGE));
    let limit = parseInt(String(params.limit || this.DEFAULT_LIMIT));

    page = isNaN(page) || page < 1 ? this.DEFAULT_PAGE : page;
    limit = isNaN(limit) || limit < 1 ? this.DEFAULT_LIMIT : limit;
    limit = limit > this.MAX_LIMIT ? this.MAX_LIMIT : limit;

    const skip = (page - 1) * limit;

    return { page, limit, skip };
  }

  static createPaginationMeta(
    page: number,
    limit: number,
    total: number,
  ): PaginationMeta {
    const totalPages = Math.ceil(total / limit);

    return {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    };
  }

  static createPaginatedResult<T>(
    data: T[],
    page: number,
    limit: number,
    total: number,
  ): PaginatedResult<T> {
    return {
      data,
      pagination: this.createPaginationMeta(page, limit, total),
    };
  }
}
