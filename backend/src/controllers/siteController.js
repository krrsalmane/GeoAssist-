import * as siteService from '../services/siteService.js';


export const getSites = async (req, res) => {
  const sites = await siteService.getClientSites(req.user._id);
  res.json(sites);
};


export const createSite = async (req, res) => {
  const site = await siteService.createSite(req.user._id, req.body);
  res.status(201).json(site);
};


export const updateSite = async (req, res) => {
  const site = await siteService.updateSite(req.user._id, req.params.id, req.body);
  res.json(site);
};