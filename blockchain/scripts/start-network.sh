#!/bin/bash

# Exit on first error
set -e

# Generate crypto material and channel artifacts
echo "Generating crypto material..."
cryptogen generate --config=./network-config/crypto-config.yaml --output="crypto-config"

echo "Generating genesis block..."
configtxgen -profile TwoOrgsOrdererGenesis -channelID system-channel -outputBlock ./channel-artifacts/genesis.block

echo "Generating channel creation transaction..."
configtxgen -profile TwoOrgsChannel -outputCreateChannelTx ./channel-artifacts/channel.tx -channelID mychannel

echo "Generating anchor peer update for Org1..."
configtxgen -profile TwoOrgsChannel -outputAnchorPeersUpdate ./channel-artifacts/Org1MSPanchors.tx -channelID mychannel -asOrg Org1MSP

# Start the network
echo "Starting network..."
docker-compose -f network-config/docker-compose.yaml up -d

# Wait for containers to start
sleep 10

# Create and join channel
echo "Creating channel..."
docker exec cli peer channel create -o orderer.example.com:7050 -c mychannel -f ./channel-artifacts/channel.tx --tls true --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

echo "Joining peer to channel..."
docker exec cli peer channel join -b mychannel.block

# Install and instantiate chaincode
echo "Installing chaincode..."
docker exec cli peer chaincode install -n voting -v 1.0 -p github.com/chaincode/go

echo "Instantiating chaincode..."
docker exec cli peer chaincode instantiate -o orderer.example.com:7050 -C mychannel -n voting -v 1.0 -c '{"Args":[]}' --tls true --cafile /opt/gopath/src/github.com/hyperledger/fabric/peer/crypto/ordererOrganizations/example.com/orderers/orderer.example.com/msp/tlscacerts/tlsca.example.com-cert.pem

echo "Network started successfully!"