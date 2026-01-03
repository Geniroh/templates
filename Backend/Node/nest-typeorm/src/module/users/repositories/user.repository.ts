// import { EntityRepository, Repository } from 'typeorm';
// import { User } from '../entities/user.entity';

// @EntityRepository(User)
// export class UserRepository extends Repository<User> {}

// // custom-user.repository.ts
import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { User } from '../entities/user.entity';

@Injectable()
export class UserRepository extends Repository<User> {
  constructor(private dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }

  // Custom method
  async findByEmail(email: string): Promise<User | null> {
    return await this.findOne({ where: { email } });
  }
}
