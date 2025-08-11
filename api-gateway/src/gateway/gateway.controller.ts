// src/gateway/gateway.controller.ts
import { HttpService } from '@nestjs/axios';
import {
  Controller,
  All,
  Req,
  Res,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';

@Controller()
export class GatewayController {
  private serviceMap: { [key: string]: string | undefined } = {
    user: undefined,
    wallet: undefined,
    // transaction: 'http://localhost:3003',
  };

  constructor(
    private readonly httpService: HttpService,
    private configService: ConfigService,
  ) {
    this.serviceMap['user'] =
      this.configService.get<string>('app.userServiceUrl');
    this.serviceMap['wallet'] = this.configService.get<string>(
      'app.walletServiceUrl',
    );
  }

  @All('*')
  async proxy(@Req() req: Request, @Res() res: Response) {
    let [_, serviceName, ...restPath] = req.path.split('/');

    const originalServiceName = serviceName === 'auth' ? 'user' : serviceName;

    const targetService = this.serviceMap[originalServiceName];

    if (!targetService) {
      throw new HttpException('Service Not Found', HttpStatus.NOT_FOUND);
    }

    const url = `${targetService}/${serviceName}/${restPath.join('/')}`;
    //  const url = `${targetService}/${serviceName}${restPath.length > 0 ? '/' + restPath.join('/') : ''}`;
    try {
      // Clean up headers for the proxied request
      const cleanHeaders = { ...req.headers };
      delete cleanHeaders.host; // Remove original host header
      delete cleanHeaders['content-length']; // Let axios handle content-length

      console.log('Proxying request to:', {
        method: req.method,
        url,
        headers: {
          ...cleanHeaders,
          'Content-Type': 'application/json',
        },
        data: req.body,
        params: req.query,
      });

      const response = await this.httpService
        .request({
          method: req.method,
          url,
          headers: {
            ...cleanHeaders,
            'Content-Type': 'application/json',
          },
          data: req.body,
          params: req.query,
        })
        .toPromise();

      if (response) {
        res.status(response.status).send(response.data);
      } else {
        res.status(500).send({ message: 'No response from target service' });
      }
    } catch (err) {
      console.log(err);
      if (err.response) {
        res.status(err.response.status).send(err.response.data);
      } else if (err.code === 'ECONNREFUSED') {
        res.status(503).send({
          message: 'Service Unavailable',
          detail: 'Unable to connect to the target service',
          service: originalServiceName,
        });
      } else {
        res.status(500).send({
          message: 'Gateway Error',
          detail: err.message,
          service: originalServiceName,
        });
      }
    }
  }
}
