import {
  IPaginationOptions,
  Pagination,
  paginate,
} from 'nestjs-typeorm-paginate';
import { FindManyOptions, FindOptionsWhere, Repository } from 'typeorm';
import {
  runOnTransactionCommit,
  runOnTransactionComplete,
} from 'typeorm-transactional';

export abstract class BaseRepository<T> extends Repository<T> {
  protected repo: Repository<T>;

  constructor(repo: Repository<T>) {
    super(repo.target, repo.manager, repo.queryRunner);

    this.repo = repo;
  }

  public async findAll(
    options: IPaginationOptions,
    search?: FindOptionsWhere<T> | FindManyOptions<T>,
  ): Promise<Pagination<T>> {
    /**
     * to insert filters or ordering, insert "where" and "order"
     * in an object as the last parameter.
     *
     * Example:
     * const searchFilter = {
     *  where: { id: 1234 },
     *  order: { id: 'DESC' },
     * }
     * return await paginate<entity>(repository, options, searchFilter)
     */
    return paginate<T>(this.repo, options, search);
  }

  public async findById(id: string | number): Promise<T | null> {
    return this.findOneBy({ id: id } as unknown as FindOptionsWhere<T>);
  }

  public async store(data: any): Promise<T> {
    const result = await this.save(data);

    /*
        runOnTransactionCommit(cb)
        takes a callback to be executed after the current
        transaction was sucessfully committed
      */
    runOnTransactionCommit(() => {
      console.log('\n \n \n transaction has been commited \n \n \n');
    });

    /*
        runOnTransactionComplete(cb)
        takes a callback to be executed at the completion of the current transactional context.
        If there was an error, it gets passed as an argument.
      */
    runOnTransactionComplete(() => {
      console.log('\n \n \n transaction has been completed \n \n \n');
    });

    /*
      runOnTransactionRollback(cb)
      takes a callback to be executed after the current transaction rolls back.
      The callback gets the error that initiated the roolback as a parameter.

      runOnTransactionRollback(() => {
        console.log('\n \n \n rollback executed \n \n \n');
      });
    */

    return result;
  }

  public async updateOne(id: string, data: any): Promise<T | undefined> {
    const record = await this.findById(id);

    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-expect-error
    if (!record?.id) {
      return undefined;
    }

    Object.assign(record, data);

    return this.save(record);
  }

  public async destroy(id: number): Promise<void> {
    await this.delete(id);
  }
}
