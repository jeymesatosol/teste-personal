import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { TagsService } from '../../application/tags/tags.service';

@ApiTags('tags')
@ApiBearerAuth()
@Controller('api/tags')
export class TagsController {
  constructor(private readonly tags: TagsService) {}

  @Get()
  listar() {
    return this.tags.listar();
  }
}
