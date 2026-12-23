import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(error: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Erreur de base de données';

    if (error.code === 'P2002') {
      status = HttpStatus.CONFLICT;
      message = 'Cette valeur existe déjà';
    } else if (error.code === 'P2003') {
      status = HttpStatus.CONFLICT;
      message = 'Cet élément est lié à d’autres données';
    } else if (error.code === 'P2025') {
      status = HttpStatus.NOT_FOUND;
      message = 'Élément introuvable';
    }

    response.status(status).json({ statusCode: status, message });
  }
}