import { Module } from '@nestjs/common';
import { YardasService } from './yardas.service';
import { YardasController } from './yardas.controller';


@Module({
 controllers: [YardasController],
 providers: [YardasService],
})
export class YardasModule {}
