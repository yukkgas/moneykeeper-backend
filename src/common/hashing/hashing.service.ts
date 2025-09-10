import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class HashingService {
  async hashData(data: string): Promise<string> {
    return await bcrypt.hash(data, 10);
  }
}
