import { Test, TestingModule } from '@nestjs/testing';
import { InfractoresNoRegistradosController } from './infractores-no-registrados.controller';

describe('InfractoresNoRegistradosController', () => {
  let controller: InfractoresNoRegistradosController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InfractoresNoRegistradosController],
    }).compile();

    controller = module.get<InfractoresNoRegistradosController>(InfractoresNoRegistradosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
