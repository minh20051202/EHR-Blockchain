/*
 * Copyright IBM Corp. All Rights Reserved.
 *
 * SPDX-License-Identifier: Apache-2.0
 */

'use strict';
const sinon = require('sinon');
const chai = require('chai');
const sinonChai = require('sinon-chai');
const expect = chai.expect;

const { Context } = require('fabric-contract-api');
const { ChaincodeStub } = require('fabric-shim');

const EhrChainCode = require('../lib/ehrChainCode.js');

chai.use(sinonChai);

describe('EHR Chaincode Tests', () => {
    let transactionContext, chaincodeStub;
    beforeEach(() => {
        transactionContext = new Context();

        chaincodeStub = sinon.createStubInstance(ChaincodeStub);
        transactionContext.setChaincodeStub(chaincodeStub);

        chaincodeStub.putState.callsFake((key, value) => {
            if (!chaincodeStub.states) {
                chaincodeStub.states = {};
            }
            chaincodeStub.states[key] = value;
        });

        chaincodeStub.getState.callsFake(async (key) => {
            let ret;
            if (chaincodeStub.states) {
                ret = chaincodeStub.states[key];
            }
            return Promise.resolve(ret);
        });

        chaincodeStub.getStateByPartialCompositeKey.callsFake(
            async (objectType, attributes) => {
                function* internalGetStateByPartialCompositeKey() {
                    if (chaincodeStub.states) {
                        // Shallow copy
                        const copied = Object.assign({}, chaincodeStub.states);

                        for (let key in copied) {
                            if (key.includes(attributes[0])) {
                                yield { value: Buffer.from(copied[key]) };
                            }
                        }
                    }
                }

                return Promise.resolve(internalGetStateByPartialCompositeKey());
            }
        );
    });

    describe('Test getAllRecordsByPatientId', () => {
        it('should return success on getAllRecordsByPatientId', async () => {
            let ehrChainCode = new EhrChainCode();

            const patientId = 'P001';
            const recordId1 = 'R001';
            const recordId2 = 'R002';

            const record1 = {
                recordId: recordId1,
                patientId: patientId,
                data: 'some data 1',
            };

            const record2 = {
                recordId: recordId2,
                patientId: patientId,
                data: 'some data 2',
            };

            // Mock state
            chaincodeStub.states = {};
            chaincodeStub.states[`record${patientId}${recordId1}`] =
                JSON.stringify(record1);
            chaincodeStub.states[`record${patientId}${recordId2}`] =
                JSON.stringify(record2);

            let ret = await ehrChainCode.getAllRecordsByPatientId(
                transactionContext,
                JSON.stringify({ patientId })
            );
            ret = JSON.parse(ret);
            expect(ret.length).to.equal(2);

            // Note: Order isn't guaranteed in map iteration, so we check if both exist
            const ids = ret.map((r) => r.recordId);
            expect(ids).to.include(recordId1);
            expect(ids).to.include(recordId2);
        });
    });
});
