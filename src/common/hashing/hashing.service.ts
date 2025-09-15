import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class HashingService {
  async hashData(data: string): Promise<string> {
    return await bcrypt.hash(data, 10);
  }

  async compareData(data: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(data, hash);
  }
}
