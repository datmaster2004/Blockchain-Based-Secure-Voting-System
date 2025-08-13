package main

import (
	"encoding/json"
	"fmt"
	"strconv"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// SmartContract provides functions for managing votes
type SmartContract struct {
	contractapi.Contract
}

// Vote represents a voting record
type Vote struct {
	VoterID  string `json:"voterID"`
	Choice   string `json:"choice"`
	ZKPProof string `json:"zkpProof"`
	Timestamp string `json:"timestamp"`
}

// InitLedger initializes the chaincode with sample data
func (s *SmartContract) InitLedger(ctx contractapi.TransactionContextInterface) error {
	votes := []Vote{
		{VoterID: "admin", Choice: "init", ZKPProof: "init", Timestamp: "0"},
	}

	for i, vote := range votes {
		voteAsBytes, _ := json.Marshal(vote)
		err := ctx.GetStub().PutState("VOTE"+strconv.Itoa(i), voteAsBytes)
		if err != nil {
			return fmt.Errorf("failed to put to world state: %v", err)
		}
	}
	return nil
}

// CastVote adds a new vote to the world state
func (s *SmartContract) CastVote(ctx contractapi.TransactionContextInterface, voteID string, voterID string, choice string, zkpProof string) error {
	exists, err := s.VoteExists(ctx, voteID)
	if err != nil {
		return err
	}
	if exists {
		return fmt.Errorf("the vote %s already exists", voteID)
	}

	vote := Vote{
		VoterID:  voterID,
		Choice:   choice,
		ZKPProof: zkpProof,
		Timestamp: ctx.GetStub().GetTxTimestamp().String(),
	}
	voteAsBytes, _ := json.Marshal(vote)
	return ctx.GetStub().PutState(voteID, voteAsBytes)
}

// GetVote returns the vote stored in the world state with given id
func (s *SmartContract) GetVote(ctx contractapi.TransactionContextInterface, voteID string) (*Vote, error) {
	voteJSON, err := ctx.GetStub().GetState(voteID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if voteJSON == nil {
		return nil, fmt.Errorf("the vote %s does not exist", voteID)
	}

	var vote Vote
	err = json.Unmarshal(voteJSON, &vote)
	if err != nil {
		return nil, err
	}

	return &vote, nil
}

// VoteExists returns true when vote with given ID exists in world state
func (s *SmartContract) VoteExists(ctx contractapi.TransactionContextInterface, voteID string) (bool, error) {
	voteJSON, err := ctx.GetStub().GetState(voteID)
	if err != nil {
		return false, fmt.Errorf("failed to read from world state: %v", err)
	}
	return voteJSON != nil, nil
}

// GetAllVotes returns all votes found in world state
func (s *SmartContract) GetAllVotes(ctx contractapi.TransactionContextInterface) ([]*Vote, error) {
	resultsIterator, err := ctx.GetStub().GetStateByRange("", "")
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var votes []*Vote
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var vote Vote
		err = json.Unmarshal(queryResponse.Value, &vote)
		if err != nil {
			return nil, err
		}
		votes = append(votes, &vote)
	}

	return votes, nil
}

func main() {
	chaincode, err := contractapi.NewChaincode(&SmartContract{})
	if err != nil {
		fmt.Printf("Error creating voting chaincode: %s", err.Error())
		return
	}

	if err := chaincode.Start(); err != nil {
		fmt.Printf("Error starting voting chaincode: %s", err.Error())
	}
}